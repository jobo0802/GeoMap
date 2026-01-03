import { prisma } from '../db/client';
import { computeCountryScore, computePartyScore } from '../services/compute.service';

export async function recomputeScores() {
  console.log('🔄 Starting score recomputation...');

  // Get all countries and parties
  const countries = await prisma.country.findMany();
  const parties = await prisma.party.findMany();

  let countryCount = 0;
  let partyCount = 0;

  // Compute country scores (Mode A)
  for (const country of countries) {
    try {
      await computeCountryScore(country.id);
      countryCount++;
      console.log(`✓ Computed scores for ${country.name}`);
    } catch (error) {
      console.error(`✗ Failed to compute scores for ${country.name}:`, error);
    }
  }

  // Compute party scores (Mode B)
  for (const party of parties) {
    try {
      await computePartyScore(party.id);
      partyCount++;
      console.log(`✓ Computed scores for party ${party.name}`);
    } catch (error) {
      console.error(`✗ Failed to compute scores for party ${party.name}:`, error);
    }
  }

  console.log('✅ Recomputation completed');

  return {
    message: 'Scores recomputed successfully',
    counts: {
      countryScores: countryCount,
      partyScores: partyCount
    }
  };
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  recomputeScores()
    .then(result => {
      console.log(result);
      process.exit(0);
    })
    .catch(error => {
      console.error('Recompute failed:', error);
      process.exit(1);
    });
}
