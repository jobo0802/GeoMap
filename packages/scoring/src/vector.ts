/**
 * Vector operations for scoring calculations
 */

export type Vector = Map<string, number>;

/**
 * Create a vector from feature weights
 */
export function createVectorFromWeights(weights: Array<{ featureKey: string; weight: number }>): Vector {
  const vector = new Map<string, number>();
  for (const { featureKey, weight } of weights) {
    vector.set(featureKey, weight);
  }
  return vector;
}

/**
 * Create a vector from signals (observations)
 * Aggregates multiple signals for the same feature
 */
export function createVectorFromSignals(
  signals: Array<{ featureKey: string; magnitude: number; direction?: number }>
): Vector {
  const vector = new Map<string, number>();

  for (const signal of signals) {
    const current = vector.get(signal.featureKey) || 0;
    const direction = signal.direction ?? 1;
    const value = signal.magnitude * direction;
    vector.set(signal.featureKey, current + value);
  }

  // Clamp values to [-1, 1]
  for (const [key, value] of vector.entries()) {
    vector.set(key, Math.max(-1, Math.min(1, value)));
  }

  return vector;
}

/**
 * Calculate dot product of two vectors
 */
export function dotProduct(v1: Vector, v2: Vector): number {
  let sum = 0;
  const allKeys = new Set([...v1.keys(), ...v2.keys()]);

  for (const key of allKeys) {
    const val1 = v1.get(key) || 0;
    const val2 = v2.get(key) || 0;
    sum += val1 * val2;
  }

  return sum;
}

/**
 * Calculate magnitude (L2 norm) of a vector
 */
export function magnitude(v: Vector): number {
  let sumSquares = 0;
  for (const value of v.values()) {
    sumSquares += value * value;
  }
  return Math.sqrt(sumSquares);
}

/**
 * Calculate cosine similarity between two vectors
 * Returns value in [-1, 1], normalized to [0, 1] for our purposes
 */
export function cosineSimilarity(v1: Vector, v2: Vector): number {
  const dot = dotProduct(v1, v2);
  const mag1 = magnitude(v1);
  const mag2 = magnitude(v2);

  if (mag1 === 0 || mag2 === 0) {
    return 0;
  }

  const cosSim = dot / (mag1 * mag2);

  // Normalize from [-1, 1] to [0, 1]
  return (cosSim + 1) / 2;
}

/**
 * Get feature contributions to similarity score
 * Returns sorted array of contributions
 */
export function getContributions(
  obsVector: Vector,
  templateVector: Vector,
  limit = 5
): Array<{ featureKey: string; contribution: number }> {
  const contributions: Array<{ featureKey: string; contribution: number }> = [];

  const allKeys = new Set([...obsVector.keys(), ...templateVector.keys()]);

  for (const key of allKeys) {
    const obsVal = obsVector.get(key) || 0;
    const templateVal = templateVector.get(key) || 0;
    const contribution = obsVal * templateVal;

    if (contribution !== 0) {
      contributions.push({ featureKey: key, contribution });
    }
  }

  // Sort by absolute contribution, descending
  contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));

  return contributions.slice(0, limit);
}
