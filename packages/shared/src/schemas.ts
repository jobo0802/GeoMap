import { z } from 'zod';

export const alignmentKeySchema = z.enum(['US', 'CHINA', 'ISRAEL']);
export const topAlignmentSchema = z.enum(['US', 'CHINA', 'ISRAEL', 'INDEPENDENT']);
export const modeSchema = z.enum(['A', 'B']);

export const countryParamsSchema = z.object({
  iso3: z.string().length(3).toUpperCase()
});

export const seedResponseSchema = z.object({
  message: z.string(),
  counts: z.object({
    features: z.number(),
    templates: z.number(),
    countries: z.number(),
    parties: z.number(),
    actionSignals: z.number(),
    partySignals: z.number(),
    powerBalances: z.number()
  })
});

export const recomputeResponseSchema = z.object({
  message: z.string(),
  counts: z.object({
    countryScores: z.number(),
    partyScores: z.number()
  })
});
