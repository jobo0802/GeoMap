export type AlignmentKey = 'US' | 'CHINA' | 'ISRAEL';
export type TopAlignment = AlignmentKey | 'INDEPENDENT';
export type Mode = 'A' | 'B';

export interface AlignmentScores {
  usScore: number;
  chinaScore: number;
  israelScore: number;
  independentScore: number;
  topAlignment: TopAlignment;
}

export interface CountryListItem {
  id: string;
  iso2: string;
  iso3: string;
  name: string;
  region: string;
  modeAScores: AlignmentScores | null;
}

export interface Party {
  id: string;
  name: string;
  abbreviation: string | null;
  ideologyTag: string | null;
  modeBScores: AlignmentScores | null;
}

export interface PowerBalance {
  date: Date;
  dominantParty: {
    id: string;
    name: string;
    share: number;
  };
  weakerParty: {
    id: string;
    name: string;
    share: number;
  } | null;
  notes: string | null;
}

export interface FeatureContribution {
  featureKey: string;
  featureDescription: string;
  contribution: number;
}

export interface ScoreExplanation {
  topFeatures: FeatureContribution[];
  maxSimilarity?: number;
}

export interface CountryDetails {
  id: string;
  iso2: string;
  iso3: string;
  name: string;
  region: string;
  modeA: AlignmentScores & {
    explanation: {
      us: ScoreExplanation;
      china: ScoreExplanation;
      israel: ScoreExplanation;
      independent: ScoreExplanation;
    };
  } | null;
  modeB: {
    parties: Array<Party & {
      explanation: {
        us: ScoreExplanation;
        china: ScoreExplanation;
        israel: ScoreExplanation;
        independent: ScoreExplanation;
      } | null;
    }>;
  };
  powerBalance: PowerBalance | null;
  gap: {
    modeAAlignment: TopAlignment;
    modeAPercentage: number;
    dominantPartyAlignment: TopAlignment | null;
    dominantPartyPercentage: number | null;
    explanation: string;
  } | null;
}

export interface Template {
  id: string;
  key: AlignmentKey;
  name: string;
  version: string;
  description: string | null;
}
