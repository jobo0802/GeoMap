import { prisma } from '../db/client';
import type { CountryListItem, CountryDetails, TopAlignment } from '@geomap/shared';

export async function getCountries(): Promise<CountryListItem[]> {
  const countries = await prisma.country.findMany({
    include: {
      countryScores: {
        orderBy: { date: 'desc' },
        take: 1
      }
    },
    orderBy: { name: 'asc' }
  });

  return countries.map(country => {
    const latestScore = country.countryScores[0];

    return {
      id: country.id,
      iso2: country.iso2,
      iso3: country.iso3,
      name: country.name,
      region: country.region,
      modeAScores: latestScore ? {
        usScore: latestScore.usScore,
        chinaScore: latestScore.chinaScore,
        israelScore: latestScore.israelScore,
        independentScore: latestScore.independentScore,
        topAlignment: latestScore.topAlignment as TopAlignment
      } : null
    };
  });
}

export async function getCountryDetails(iso3: string): Promise<CountryDetails | null> {
  const country = await prisma.country.findUnique({
    where: { iso3 },
    include: {
      countryScores: {
        orderBy: { date: 'desc' },
        take: 1
      },
      parties: {
        include: {
          partyScores: {
            orderBy: { date: 'desc' },
            take: 1
          }
        }
      },
      powerBalances: {
        orderBy: { date: 'desc' },
        take: 1,
        include: {
          dominantParty: true,
          weakerParty: true
        }
      }
    }
  });

  if (!country) {
    return null;
  }

  const latestCountryScore = country.countryScores[0];
  const latestPowerBalance = country.powerBalances[0];

  // Build Mode A
  const modeA = latestCountryScore ? {
    usScore: latestCountryScore.usScore,
    chinaScore: latestCountryScore.chinaScore,
    israelScore: latestCountryScore.israelScore,
    independentScore: latestCountryScore.independentScore,
    topAlignment: latestCountryScore.topAlignment as TopAlignment,
    explanation: latestCountryScore.explainJson as any
  } : null;

  // Build Mode B
  const parties = country.parties.map(party => {
    const latestPartyScore = party.partyScores[0];
    return {
      id: party.id,
      name: party.name,
      abbreviation: party.abbreviation,
      ideologyTag: party.ideologyTag,
      modeBScores: latestPartyScore ? {
        usScore: latestPartyScore.usScore,
        chinaScore: latestPartyScore.chinaScore,
        israelScore: latestPartyScore.israelScore,
        independentScore: latestPartyScore.independentScore,
        topAlignment: latestPartyScore.topAlignment as TopAlignment
      } : null,
      explanation: latestPartyScore ? (latestPartyScore.explainJson as any) : null
    };
  });

  // Build power balance
  const powerBalance = latestPowerBalance ? {
    date: latestPowerBalance.date,
    dominantParty: {
      id: latestPowerBalance.dominantParty.id,
      name: latestPowerBalance.dominantParty.name,
      share: latestPowerBalance.dominantShare
    },
    weakerParty: latestPowerBalance.weakerParty ? {
      id: latestPowerBalance.weakerParty.id,
      name: latestPowerBalance.weakerParty.name,
      share: latestPowerBalance.weakerShare!
    } : null,
    notes: latestPowerBalance.notes
  } : null;

  // Build gap analysis
  let gap = null;
  if (modeA && powerBalance) {
    const dominantPartyScore = parties.find(p => p.id === powerBalance.dominantParty.id);

    if (dominantPartyScore?.modeBScores) {
      const modeATop = modeA.topAlignment;
      const modeBTop = dominantPartyScore.modeBScores.topAlignment;

      let explanation = '';
      if (modeATop === modeBTop) {
        explanation = `The country's actions align with the dominant party's policy positions (both ${modeATop}-aligned).`;
      } else {
        explanation = `Gap detected: The country's actions are ${modeATop}-aligned (${modeA[`${modeATop.toLowerCase()}Score` as keyof typeof modeA].toFixed(1)}%), but the dominant party ${powerBalance.dominantParty.name} is ${modeBTop}-aligned (${dominantPartyScore.modeBScores[`${modeBTop.toLowerCase()}Score` as keyof typeof dominantPartyScore.modeBScores].toFixed(1)}%). This suggests potential constraints on the party's ability to implement its preferred policies.`;
      }

      gap = {
        modeAAlignment: modeA.topAlignment,
        modeAPercentage: modeA.topAlignment === 'US' ? modeA.usScore :
          modeA.topAlignment === 'CHINA' ? modeA.chinaScore :
          modeA.topAlignment === 'ISRAEL' ? modeA.israelScore :
          modeA.independentScore,
        dominantPartyAlignment: dominantPartyScore.modeBScores.topAlignment,
        dominantPartyPercentage: dominantPartyScore.modeBScores.topAlignment === 'US' ? dominantPartyScore.modeBScores.usScore :
          dominantPartyScore.modeBScores.topAlignment === 'CHINA' ? dominantPartyScore.modeBScores.chinaScore :
          dominantPartyScore.modeBScores.topAlignment === 'ISRAEL' ? dominantPartyScore.modeBScores.israelScore :
          dominantPartyScore.modeBScores.independentScore,
        explanation
      };
    }
  }

  return {
    id: country.id,
    iso2: country.iso2,
    iso3: country.iso3,
    name: country.name,
    region: country.region,
    modeA,
    modeB: { parties },
    powerBalance,
    gap
  };
}
