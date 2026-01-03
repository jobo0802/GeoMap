export interface FeatureWeight {
  featureKey: string;
  weight: number;
}

export interface Template {
  key: 'US' | 'CHINA' | 'ISRAEL';
  weights: FeatureWeight[];
}

export interface Signal {
  featureKey: string;
  magnitude: number;
  direction?: number;
}

export interface FeatureInfo {
  key: string;
  description: string;
}

export interface AlignmentResult {
  usScore: number;
  chinaScore: number;
  israelScore: number;
  independentScore: number;
  topAlignment: 'US' | 'CHINA' | 'ISRAEL' | 'INDEPENDENT';
  explanation: {
    us: TemplateExplanation;
    china: TemplateExplanation;
    israel: TemplateExplanation;
    independent: IndependentExplanation;
  };
}

export interface TemplateExplanation {
  similarity: number;
  topContributions: Array<{
    featureKey: string;
    featureDescription: string;
    contribution: number;
  }>;
}

export interface IndependentExplanation {
  maxSimilarity: number;
  topContributions: Array<{
    featureKey: string;
    featureDescription: string;
    contribution: number;
  }>;
}
