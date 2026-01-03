import { prisma } from '../db/client';
import { computeAlignment } from '@geomap/scoring';
import type { Template as ScoringTemplate, Signal, FeatureInfo } from '@geomap/scoring';

export async function computeCountryScore(countryId: string) {
  // Load templates with weights
  const templates = await prisma.policyTemplate.findMany({
    include: {
      weights: {
        include: {
          feature: true
        }
      }
    }
  });

  const scoringTemplates: ScoringTemplate[] = templates.map(t => ({
    key: t.key as 'US' | 'CHINA' | 'ISRAEL',
    weights: t.weights.map(w => ({
      featureKey: w.feature.key,
      weight: w.weight
    }))
  }));

  // Load all features
  const features = await prisma.feature.findMany();
  const featureInfos: FeatureInfo[] = features.map(f => ({
    key: f.key,
    description: f.description
  }));

  // Load action signals for this country
  const actionSignals = await prisma.actionSignal.findMany({
    where: { countryId },
    include: { feature: true }
  });

  const signals: Signal[] = actionSignals.map(s => ({
    featureKey: s.feature.key,
    magnitude: s.magnitude,
    direction: s.direction ?? undefined
  }));

  // Compute alignment
  const result = computeAlignment(signals, scoringTemplates, featureInfos);

  // Save snapshot
  const snapshot = await prisma.countryScoreSnapshot.create({
    data: {
      countryId,
      mode: 'A',
      usScore: result.usScore,
      chinaScore: result.chinaScore,
      israelScore: result.israelScore,
      independentScore: result.independentScore,
      topAlignment: result.topAlignment,
      explainJson: result.explanation as any
    }
  });

  // Update country lastComputedAt
  await prisma.country.update({
    where: { id: countryId },
    data: { lastComputedAt: new Date() }
  });

  return snapshot;
}

export async function computePartyScore(partyId: string) {
  // Load templates with weights
  const templates = await prisma.policyTemplate.findMany({
    include: {
      weights: {
        include: {
          feature: true
        }
      }
    }
  });

  const scoringTemplates: ScoringTemplate[] = templates.map(t => ({
    key: t.key as 'US' | 'CHINA' | 'ISRAEL',
    weights: t.weights.map(w => ({
      featureKey: w.feature.key,
      weight: w.weight
    }))
  }));

  // Load all features
  const features = await prisma.feature.findMany();
  const featureInfos: FeatureInfo[] = features.map(f => ({
    key: f.key,
    description: f.description
  }));

  // Load party signals
  const partySignals = await prisma.partySignal.findMany({
    where: { partyId },
    include: { feature: true }
  });

  const signals: Signal[] = partySignals.map(s => ({
    featureKey: s.feature.key,
    magnitude: s.magnitude
  }));

  // Compute alignment
  const result = computeAlignment(signals, scoringTemplates, featureInfos);

  // Save snapshot
  const snapshot = await prisma.partyScoreSnapshot.create({
    data: {
      partyId,
      mode: 'B',
      usScore: result.usScore,
      chinaScore: result.chinaScore,
      israelScore: result.israelScore,
      independentScore: result.independentScore,
      topAlignment: result.topAlignment,
      explainJson: result.explanation as any
    }
  });

  return snapshot;
}
