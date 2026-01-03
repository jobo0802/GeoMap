import { describe, it } from 'node:test';
import assert from 'node:assert';
import { computeAlignment } from './scoring';
import type { Template, Signal, FeatureInfo } from './types';

describe('Alignment scoring', () => {
  const features: FeatureInfo[] = [
    { key: 'democracy', description: 'Democratic governance' },
    { key: 'market_economy', description: 'Free market economy' },
    { key: 'state_control', description: 'State-controlled economy' },
    { key: 'military_alliance', description: 'Military alliances' }
  ];

  const templates: Template[] = [
    {
      key: 'US',
      weights: [
        { featureKey: 'democracy', weight: 0.9 },
        { featureKey: 'market_economy', weight: 0.8 },
        { featureKey: 'state_control', weight: -0.7 }
      ]
    },
    {
      key: 'CHINA',
      weights: [
        { featureKey: 'democracy', weight: -0.6 },
        { featureKey: 'state_control', weight: 0.9 },
        { featureKey: 'market_economy', weight: 0.3 }
      ]
    },
    {
      key: 'ISRAEL',
      weights: [
        { featureKey: 'democracy', weight: 0.7 },
        { featureKey: 'military_alliance', weight: 0.8 }
      ]
    }
  ];

  it('computes US-aligned scores correctly', () => {
    const signals: Signal[] = [
      { featureKey: 'democracy', magnitude: 0.9 },
      { featureKey: 'market_economy', magnitude: 0.8 },
      { featureKey: 'state_control', magnitude: 0.1 }
    ];

    const result = computeAlignment(signals, templates, features);

    // US should have highest score
    assert.ok(result.usScore > result.chinaScore);
    assert.ok(result.usScore > result.israelScore);
    assert.strictEqual(result.topAlignment, 'US');

    // Scores should sum to 100
    const sum = result.usScore + result.chinaScore + result.israelScore + result.independentScore;
    assert.ok(Math.abs(sum - 100) < 0.01);
  });

  it('computes China-aligned scores correctly', () => {
    const signals: Signal[] = [
      { featureKey: 'state_control', magnitude: 0.9 },
      { featureKey: 'democracy', magnitude: 0.1 },
      { featureKey: 'market_economy', magnitude: 0.3 }
    ];

    const result = computeAlignment(signals, templates, features);

    // China should have highest score
    assert.ok(result.chinaScore > result.usScore);
    assert.strictEqual(result.topAlignment, 'CHINA');

    // Verify sum
    const sum = result.usScore + result.chinaScore + result.israelScore + result.independentScore;
    assert.ok(Math.abs(sum - 100) < 0.01);
  });

  it('computes independent alignment when no strong match', () => {
    const signals: Signal[] = [
      { featureKey: 'military_alliance', magnitude: 0.2 }
    ];

    const result = computeAlignment(signals, templates, features);

    // Independent should be relatively high
    assert.ok(result.independentScore > 20);

    // Verify sum
    const sum = result.usScore + result.chinaScore + result.israelScore + result.independentScore;
    assert.ok(Math.abs(sum - 100) < 0.01);
  });

  it('handles empty signals (returns 100% independent)', () => {
    const signals: Signal[] = [];

    const result = computeAlignment(signals, templates, features);

    assert.strictEqual(result.independentScore, 100);
    assert.strictEqual(result.topAlignment, 'INDEPENDENT');
  });

  it('provides explanations with feature contributions', () => {
    const signals: Signal[] = [
      { featureKey: 'democracy', magnitude: 0.9 },
      { featureKey: 'market_economy', magnitude: 0.8 }
    ];

    const result = computeAlignment(signals, templates, features);

    assert.ok(result.explanation.us.topContributions.length > 0);
    assert.ok(result.explanation.us.topContributions[0].featureDescription);
    assert.strictEqual(typeof result.explanation.us.similarity, 'number');
  });

  it('throws error when templates are missing', () => {
    const signals: Signal[] = [{ featureKey: 'democracy', magnitude: 0.5 }];
    const incompleteTemplates: Template[] = [
      { key: 'US', weights: [{ featureKey: 'democracy', weight: 0.5 }] }
    ];

    assert.throws(() => {
      computeAlignment(signals, incompleteTemplates, features);
    }, /Missing required templates/);
  });
});
