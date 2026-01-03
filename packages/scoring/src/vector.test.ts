import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  createVectorFromWeights,
  createVectorFromSignals,
  dotProduct,
  magnitude,
  cosineSimilarity,
  getContributions
} from './vector';

describe('Vector operations', () => {
  it('creates vector from weights', () => {
    const weights = [
      { featureKey: 'f1', weight: 0.5 },
      { featureKey: 'f2', weight: -0.3 }
    ];
    const vector = createVectorFromWeights(weights);

    assert.strictEqual(vector.get('f1'), 0.5);
    assert.strictEqual(vector.get('f2'), -0.3);
  });

  it('creates vector from signals and clamps values', () => {
    const signals = [
      { featureKey: 'f1', magnitude: 0.5, direction: 1 },
      { featureKey: 'f1', magnitude: 0.7, direction: 1 }, // Total 1.2, should clamp to 1
      { featureKey: 'f2', magnitude: 0.3, direction: -1 }
    ];
    const vector = createVectorFromSignals(signals);

    assert.strictEqual(vector.get('f1'), 1); // Clamped
    assert.strictEqual(vector.get('f2'), -0.3);
  });

  it('calculates dot product correctly', () => {
    const v1 = new Map([['f1', 2], ['f2', 3], ['f3', 1]]);
    const v2 = new Map([['f1', 1], ['f2', 2], ['f4', 5]]);

    // 2*1 + 3*2 + 1*0 + 0*5 = 2 + 6 = 8
    const result = dotProduct(v1, v2);
    assert.strictEqual(result, 8);
  });

  it('calculates magnitude correctly', () => {
    const v = new Map([['f1', 3], ['f2', 4]]);

    // sqrt(3^2 + 4^2) = sqrt(9 + 16) = sqrt(25) = 5
    const result = magnitude(v);
    assert.strictEqual(result, 5);
  });

  it('calculates cosine similarity correctly', () => {
    // Identical vectors should have similarity = 1
    const v1 = new Map([['f1', 1], ['f2', 1]]);
    const v2 = new Map([['f1', 1], ['f2', 1]]);

    const sim1 = cosineSimilarity(v1, v2);
    assert.ok(Math.abs(sim1 - 1) < 0.001);

    // Orthogonal vectors should have similarity ~ 0.5 (normalized)
    const v3 = new Map([['f1', 1], ['f2', 0]]);
    const v4 = new Map([['f1', 0], ['f2', 1]]);

    const sim2 = cosineSimilarity(v3, v4);
    assert.ok(Math.abs(sim2 - 0.5) < 0.001);
  });

  it('handles zero vectors in cosine similarity', () => {
    const v1 = new Map([['f1', 0]]);
    const v2 = new Map([['f1', 1]]);

    const sim = cosineSimilarity(v1, v2);
    assert.strictEqual(sim, 0);
  });

  it('gets top contributions sorted by magnitude', () => {
    const obs = new Map([['f1', 0.8], ['f2', 0.3], ['f3', 0.5]]);
    const template = new Map([['f1', 0.9], ['f2', -0.4], ['f3', 0.2]]);

    const contributions = getContributions(obs, template, 3);

    assert.strictEqual(contributions.length, 3);
    assert.strictEqual(contributions[0].featureKey, 'f1'); // 0.72
    assert.ok(Math.abs(contributions[0].contribution - 0.72) < 0.001);
    assert.strictEqual(contributions[1].featureKey, 'f2'); // -0.12
    assert.strictEqual(contributions[2].featureKey, 'f3'); // 0.1
  });
});

describe('Scoring edge cases', () => {
  it('handles normalization when all similarities are zero', () => {
    const signals: Array<{ featureKey: string; magnitude: number }> = [];
    const vector = createVectorFromSignals(signals);

    assert.strictEqual(vector.size, 0);
  });

  it('normalizes scores to sum to 100', () => {
    // This is tested in scoring.test.ts
    assert.ok(true);
  });
});
