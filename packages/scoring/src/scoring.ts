import {
  createVectorFromSignals,
  createVectorFromWeights,
  cosineSimilarity,
  getContributions,
  type Vector
} from './vector';
import type {
  Template,
  Signal,
  FeatureInfo,
  AlignmentResult,
  TemplateExplanation,
  IndependentExplanation
} from './types';

/**
 * Compute alignment scores for a set of signals against templates
 */
export function computeAlignment(
  signals: Signal[],
  templates: Template[],
  features: FeatureInfo[]
): AlignmentResult {
  // Build observation vector from signals
  const obsVector = createVectorFromSignals(signals);

  // Create feature lookup
  const featureLookup = new Map(features.map(f => [f.key, f.description]));

  // Build template vectors and compute similarities
  const usTemplate = templates.find(t => t.key === 'US');
  const chinaTemplate = templates.find(t => t.key === 'CHINA');
  const israelTemplate = templates.find(t => t.key === 'ISRAEL');

  if (!usTemplate || !chinaTemplate || !israelTemplate) {
    throw new Error('Missing required templates');
  }

  const usVector = createVectorFromWeights(usTemplate.weights);
  const chinaVector = createVectorFromWeights(chinaTemplate.weights);
  const israelVector = createVectorFromWeights(israelTemplate.weights);

  const usSim = cosineSimilarity(obsVector, usVector);
  const chinaSim = cosineSimilarity(obsVector, chinaVector);
  const israelSim = cosineSimilarity(obsVector, israelVector);

  // Compute independent score
  const maxSim = Math.max(usSim, chinaSim, israelSim);
  const independentSim = Math.max(0, 1 - maxSim);

  // Normalize to percentages
  const rawScores = [usSim, chinaSim, israelSim, independentSim];
  const sumRaw = rawScores.reduce((a, b) => a + b, 0);

  let [usScore, chinaScore, israelScore, independentScore] =
    sumRaw === 0 ? [0, 0, 0, 100] : rawScores.map(s => (s / sumRaw) * 100);

  // Determine top alignment
  const scores = { US: usScore, CHINA: chinaScore, ISRAEL: israelScore, INDEPENDENT: independentScore };
  const topAlignment = (Object.entries(scores).reduce((a, b) =>
    b[1] > a[1] ? b : a
  )[0]) as 'US' | 'CHINA' | 'ISRAEL' | 'INDEPENDENT';

  // Build explanations
  const usContributions = getContributions(obsVector, usVector);
  const chinaContributions = getContributions(obsVector, chinaVector);
  const israelContributions = getContributions(obsVector, israelVector);

  const usExplanation: TemplateExplanation = {
    similarity: usSim,
    topContributions: usContributions.map(c => ({
      featureKey: c.featureKey,
      featureDescription: featureLookup.get(c.featureKey) || c.featureKey,
      contribution: c.contribution
    }))
  };

  const chinaExplanation: TemplateExplanation = {
    similarity: chinaSim,
    topContributions: chinaContributions.map(c => ({
      featureKey: c.featureKey,
      featureDescription: featureLookup.get(c.featureKey) || c.featureKey,
      contribution: c.contribution
    }))
  };

  const israelExplanation: TemplateExplanation = {
    similarity: israelSim,
    topContributions: israelContributions.map(c => ({
      featureKey: c.featureKey,
      featureDescription: featureLookup.get(c.featureKey) || c.featureKey,
      contribution: c.contribution
    }))
  };

  const independentExplanation: IndependentExplanation = {
    maxSimilarity: maxSim,
    topContributions: []
  };

  return {
    usScore,
    chinaScore,
    israelScore,
    independentScore,
    topAlignment,
    explanation: {
      us: usExplanation,
      china: chinaExplanation,
      israel: israelExplanation,
      independent: independentExplanation
    }
  };
}
