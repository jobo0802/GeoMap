import { prisma } from '../db/client';

export async function seedDatabase() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.$transaction([
    prisma.countryScoreSnapshot.deleteMany(),
    prisma.partyScoreSnapshot.deleteMany(),
    prisma.actionSignal.deleteMany(),
    prisma.partySignal.deleteMany(),
    prisma.powerBalanceSnapshot.deleteMany(),
    prisma.party.deleteMany(),
    prisma.country.deleteMany(),
    prisma.templateWeight.deleteMany(),
    prisma.policyTemplate.deleteMany(),
    prisma.feature.deleteMany()
  ]);

  // 1. Create Features
  const features = await Promise.all([
    prisma.feature.create({ data: { key: 'democracy', description: 'Democratic governance and institutions' } }),
    prisma.feature.create({ data: { key: 'free_market', description: 'Free market economic policies' } }),
    prisma.feature.create({ data: { key: 'state_control', description: 'State control of economy' } }),
    prisma.feature.create({ data: { key: 'human_rights', description: 'Human rights protection' } }),
    prisma.feature.create({ data: { key: 'us_military', description: 'Military cooperation with US' } }),
    prisma.feature.create({ data: { key: 'china_trade', description: 'Trade alignment with China' } }),
    prisma.feature.create({ data: { key: 'un_voting_us', description: 'UN voting alignment with US' } }),
    prisma.feature.create({ data: { key: 'un_voting_china', description: 'UN voting alignment with China' } }),
    prisma.feature.create({ data: { key: 'israel_support', description: 'Support for Israel policies' } }),
    prisma.feature.create({ data: { key: 'tech_cooperation', description: 'Technology cooperation and standards' } }),
    prisma.feature.create({ data: { key: 'climate_policy', description: 'Climate change policy alignment' } }),
    prisma.feature.create({ data: { key: 'sanctions_compliance', description: 'Compliance with international sanctions' } }),
    prisma.feature.create({ data: { key: 'bri_participation', description: 'Belt and Road Initiative participation' } }),
    prisma.feature.create({ data: { key: 'nato_alignment', description: 'NATO and Western alliance alignment' } }),
    prisma.feature.create({ data: { key: 'regional_autonomy', description: 'Regional autonomy and sovereignty stance' } })
  ]);

  // 2. Create Policy Templates
  const usTemplate = await prisma.policyTemplate.create({
    data: {
      key: 'US',
      name: 'United States Alignment',
      version: '1.0',
      description: 'Democratic governance, free markets, human rights, Western alliances'
    }
  });

  const chinaTemplate = await prisma.policyTemplate.create({
    data: {
      key: 'CHINA',
      name: 'China Alignment',
      version: '1.0',
      description: 'State-led development, economic pragmatism, sovereignty emphasis'
    }
  });

  const israelTemplate = await prisma.policyTemplate.create({
    data: {
      key: 'ISRAEL',
      name: 'Israel Alignment',
      version: '1.0',
      description: 'Security-focused, Western-aligned democracy, regional partnerships'
    }
  });

  // 3. Create Template Weights
  const usWeights = [
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'democracy')!.id, weight: 0.9 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'free_market')!.id, weight: 0.8 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'state_control')!.id, weight: -0.7 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'human_rights')!.id, weight: 0.85 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'us_military')!.id, weight: 0.9 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'un_voting_us')!.id, weight: 0.8 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, weight: 0.85 },
    { templateId: usTemplate.id, featureId: features.find(f => f.key === 'sanctions_compliance')!.id, weight: 0.75 }
  ];

  const chinaWeights = [
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'democracy')!.id, weight: -0.5 },
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'state_control')!.id, weight: 0.9 },
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'china_trade')!.id, weight: 0.85 },
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'un_voting_china')!.id, weight: 0.8 },
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'bri_participation')!.id, weight: 0.9 },
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, weight: 0.7 },
    { templateId: chinaTemplate.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, weight: -0.8 }
  ];

  const israelWeights = [
    { templateId: israelTemplate.id, featureId: features.find(f => f.key === 'democracy')!.id, weight: 0.7 },
    { templateId: israelTemplate.id, featureId: features.find(f => f.key === 'us_military')!.id, weight: 0.85 },
    { templateId: israelTemplate.id, featureId: features.find(f => f.key === 'israel_support')!.id, weight: 0.95 },
    { templateId: israelTemplate.id, featureId: features.find(f => f.key === 'tech_cooperation')!.id, weight: 0.8 },
    { templateId: israelTemplate.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, weight: 0.6 }
  ];

  await prisma.templateWeight.createMany({ data: [...usWeights, ...chinaWeights, ...israelWeights] });

  // 4. Create Countries
  const countries = await Promise.all([
    prisma.country.create({ data: { iso2: 'GB', iso3: 'GBR', name: 'United Kingdom', region: 'Europe' } }),
    prisma.country.create({ data: { iso2: 'DE', iso3: 'DEU', name: 'Germany', region: 'Europe' } }),
    prisma.country.create({ data: { iso2: 'PL', iso3: 'POL', name: 'Poland', region: 'Europe' } }),
    prisma.country.create({ data: { iso2: 'TR', iso3: 'TUR', name: 'Turkey', region: 'Middle East' } }),
    prisma.country.create({ data: { iso2: 'PK', iso3: 'PAK', name: 'Pakistan', region: 'South Asia' } }),
    prisma.country.create({ data: { iso2: 'VN', iso3: 'VNM', name: 'Vietnam', region: 'Southeast Asia' } }),
    prisma.country.create({ data: { iso2: 'BR', iso3: 'BRA', name: 'Brazil', region: 'South America' } }),
    prisma.country.create({ data: { iso2: 'ZA', iso3: 'ZAF', name: 'South Africa', region: 'Africa' } }),
    prisma.country.create({ data: { iso2: 'IN', iso3: 'IND', name: 'India', region: 'South Asia' } }),
    prisma.country.create({ data: { iso2: 'MX', iso3: 'MEX', name: 'Mexico', region: 'North America' } })
  ]);

  // 5. Create Parties and Signals for each country

  // UNITED KINGDOM
  const ukLabour = await prisma.party.create({
    data: { countryId: countries[0].id, name: 'Labour Party', abbreviation: 'LAB', ideologyTag: 'Center-left' }
  });
  const ukConservative = await prisma.party.create({
    data: { countryId: countries[0].id, name: 'Conservative Party', abbreviation: 'CON', ideologyTag: 'Center-right' }
  });

  // UK Action Signals (strong US alignment)
  await prisma.actionSignal.createMany({
    data: [
      { countryId: countries[0].id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.9, sourceType: 'GOVERNANCE', sourceRef: 'UK-GOV-2024' },
      { countryId: countries[0].id, featureId: features.find(f => f.key === 'free_market')!.id, magnitude: 0.85, sourceType: 'ECONOMIC', sourceRef: 'UK-ECON-2024' },
      { countryId: countries[0].id, featureId: features.find(f => f.key === 'us_military')!.id, magnitude: 0.9, sourceType: 'MILITARY', sourceRef: 'AUKUS-2024' },
      { countryId: countries[0].id, featureId: features.find(f => f.key === 'un_voting_us')!.id, magnitude: 0.85, sourceType: 'UN_VOTE', sourceRef: 'UN-2024' },
      { countryId: countries[0].id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.95, sourceType: 'ALLIANCE', sourceRef: 'NATO-2024' }
    ]
  });

  // UK Party Signals
  await prisma.partySignal.createMany({
    data: [
      { partyId: ukLabour.id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.95, sourceType: 'MANIFESTO', sourceRef: 'LAB-2024' },
      { partyId: ukLabour.id, featureId: features.find(f => f.key === 'human_rights')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'LAB-HR-2024' },
      { partyId: ukLabour.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'LAB-DEF-2024' },
      { partyId: ukConservative.id, featureId: features.find(f => f.key === 'free_market')!.id, magnitude: 0.9, sourceType: 'MANIFESTO', sourceRef: 'CON-2024' },
      { partyId: ukConservative.id, featureId: features.find(f => f.key === 'us_military')!.id, magnitude: 0.95, sourceType: 'POLICY', sourceRef: 'CON-DEF-2024' },
      { partyId: ukConservative.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.95, sourceType: 'POLICY', sourceRef: 'CON-NATO-2024' }
    ]
  });

  await prisma.powerBalanceSnapshot.create({
    data: {
      countryId: countries[0].id,
      dominantPartyId: ukLabour.id,
      dominantShare: 0.65,
      weakerPartyId: ukConservative.id,
      weakerShare: 0.35,
      notes: 'Labour won 2024 election with strong majority'
    }
  });

  // GERMANY
  const deSPD = await prisma.party.create({
    data: { countryId: countries[1].id, name: 'Social Democratic Party', abbreviation: 'SPD', ideologyTag: 'Center-left' }
  });
  const deCDU = await prisma.party.create({
    data: { countryId: countries[1].id, name: 'Christian Democratic Union', abbreviation: 'CDU', ideologyTag: 'Center-right' }
  });

  await prisma.actionSignal.createMany({
    data: [
      { countryId: countries[1].id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.95, sourceType: 'GOVERNANCE', sourceRef: 'DE-GOV-2024' },
      { countryId: countries[1].id, featureId: features.find(f => f.key === 'free_market')!.id, magnitude: 0.75, sourceType: 'ECONOMIC', sourceRef: 'DE-ECON-2024' },
      { countryId: countries[1].id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.85, sourceType: 'ALLIANCE', sourceRef: 'NATO-2024' },
      { countryId: countries[1].id, featureId: features.find(f => f.key === 'china_trade')!.id, magnitude: 0.6, sourceType: 'TRADE', sourceRef: 'DE-CN-2024' },
      { countryId: countries[1].id, featureId: features.find(f => f.key === 'human_rights')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'DE-HR-2024' }
    ]
  });

  await prisma.partySignal.createMany({
    data: [
      { partyId: deSPD.id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.95, sourceType: 'MANIFESTO', sourceRef: 'SPD-2024' },
      { partyId: deSPD.id, featureId: features.find(f => f.key === 'climate_policy')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'SPD-CLIMATE-2024' },
      { partyId: deCDU.id, featureId: features.find(f => f.key === 'free_market')!.id, magnitude: 0.85, sourceType: 'MANIFESTO', sourceRef: 'CDU-2024' },
      { partyId: deCDU.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'CDU-NATO-2024' }
    ]
  });

  await prisma.powerBalanceSnapshot.create({
    data: {
      countryId: countries[1].id,
      dominantPartyId: deCDU.id,
      dominantShare: 0.52,
      weakerPartyId: deSPD.id,
      weakerShare: 0.48,
      notes: 'Coalition government with narrow CDU lead'
    }
  });

  // PAKISTAN (interesting case: China-aligned actions, but mixed parties)
  const pkPTI = await prisma.party.create({
    data: { countryId: countries[4].id, name: 'Pakistan Tehreek-e-Insaf', abbreviation: 'PTI', ideologyTag: 'Populist' }
  });
  const pkPML = await prisma.party.create({
    data: { countryId: countries[4].id, name: 'Pakistan Muslim League', abbreviation: 'PML-N', ideologyTag: 'Conservative' }
  });

  await prisma.actionSignal.createMany({
    data: [
      { countryId: countries[4].id, featureId: features.find(f => f.key === 'china_trade')!.id, magnitude: 0.9, sourceType: 'TRADE', sourceRef: 'PK-CN-CPEC' },
      { countryId: countries[4].id, featureId: features.find(f => f.key === 'bri_participation')!.id, magnitude: 0.95, sourceType: 'TREATY', sourceRef: 'CPEC-2024' },
      { countryId: countries[4].id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.5, sourceType: 'GOVERNANCE', sourceRef: 'PK-GOV-2024' },
      { countryId: countries[4].id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.7, sourceType: 'POLICY', sourceRef: 'PK-REGIONAL-2024' },
      { countryId: countries[4].id, featureId: features.find(f => f.key === 'us_military')!.id, magnitude: 0.3, sourceType: 'MILITARY', sourceRef: 'PK-US-2024' }
    ]
  });

  await prisma.partySignal.createMany({
    data: [
      { partyId: pkPTI.id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.85, sourceType: 'MANIFESTO', sourceRef: 'PTI-2024' },
      { partyId: pkPTI.id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.6, sourceType: 'POLICY', sourceRef: 'PTI-GOV-2024' },
      { partyId: pkPML.id, featureId: features.find(f => f.key === 'china_trade')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'PML-ECON-2024' },
      { partyId: pkPML.id, featureId: features.find(f => f.key === 'bri_participation')!.id, magnitude: 0.95, sourceType: 'POLICY', sourceRef: 'PML-BRI-2024' }
    ]
  });

  await prisma.powerBalanceSnapshot.create({
    data: {
      countryId: countries[4].id,
      dominantPartyId: pkPML.id,
      dominantShare: 0.55,
      weakerPartyId: pkPTI.id,
      weakerShare: 0.45,
      notes: 'PML-N leads coalition after contested elections'
    }
  });

  // TURKEY (Independent/mixed alignment - gap between actions and party)
  const trAKP = await prisma.party.create({
    data: { countryId: countries[3].id, name: 'Justice and Development Party', abbreviation: 'AKP', ideologyTag: 'Conservative' }
  });
  const trCHP = await prisma.party.create({
    data: { countryId: countries[3].id, name: 'Republican People\'s Party', abbreviation: 'CHP', ideologyTag: 'Social democratic' }
  });

  await prisma.actionSignal.createMany({
    data: [
      { countryId: countries[3].id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.5, sourceType: 'ALLIANCE', sourceRef: 'TR-NATO-2024' },
      { countryId: countries[3].id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.85, sourceType: 'POLICY', sourceRef: 'TR-REGIONAL-2024' },
      { countryId: countries[3].id, featureId: features.find(f => f.key === 'china_trade')!.id, magnitude: 0.5, sourceType: 'TRADE', sourceRef: 'TR-CN-2024' },
      { countryId: countries[3].id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.4, sourceType: 'GOVERNANCE', sourceRef: 'TR-GOV-2024' },
      { countryId: countries[3].id, featureId: features.find(f => f.key === 'us_military')!.id, magnitude: 0.4, sourceType: 'MILITARY', sourceRef: 'TR-US-2024' }
    ]
  });

  await prisma.partySignal.createMany({
    data: [
      { partyId: trAKP.id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.9, sourceType: 'MANIFESTO', sourceRef: 'AKP-2024' },
      { partyId: trAKP.id, featureId: features.find(f => f.key === 'state_control')!.id, magnitude: 0.6, sourceType: 'POLICY', sourceRef: 'AKP-ECON-2024' },
      { partyId: trCHP.id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.85, sourceType: 'MANIFESTO', sourceRef: 'CHP-2024' },
      { partyId: trCHP.id, featureId: features.find(f => f.key === 'nato_alignment')!.id, magnitude: 0.75, sourceType: 'POLICY', sourceRef: 'CHP-NATO-2024' }
    ]
  });

  await prisma.powerBalanceSnapshot.create({
    data: {
      countryId: countries[3].id,
      dominantPartyId: trAKP.id,
      dominantShare: 0.52,
      weakerPartyId: trCHP.id,
      weakerShare: 0.48,
      notes: 'AKP maintains narrow majority after tight elections'
    }
  });

  // INDIA (Independent with democratic leanings)
  const inBJP = await prisma.party.create({
    data: { countryId: countries[8].id, name: 'Bharatiya Janata Party', abbreviation: 'BJP', ideologyTag: 'Nationalist' }
  });
  const inINC = await prisma.party.create({
    data: { countryId: countries[8].id, name: 'Indian National Congress', abbreviation: 'INC', ideologyTag: 'Center-left' }
  });

  await prisma.actionSignal.createMany({
    data: [
      { countryId: countries[8].id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.75, sourceType: 'GOVERNANCE', sourceRef: 'IN-GOV-2024' },
      { countryId: countries[8].id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.9, sourceType: 'POLICY', sourceRef: 'IN-REGIONAL-2024' },
      { countryId: countries[8].id, featureId: features.find(f => f.key === 'china_trade')!.id, magnitude: 0.3, sourceType: 'TRADE', sourceRef: 'IN-CN-2024' },
      { countryId: countries[8].id, featureId: features.find(f => f.key === 'tech_cooperation')!.id, magnitude: 0.65, sourceType: 'TECH', sourceRef: 'IN-TECH-2024' },
      { countryId: countries[8].id, featureId: features.find(f => f.key === 'un_voting_us')!.id, magnitude: 0.4, sourceType: 'UN_VOTE', sourceRef: 'UN-2024' }
    ]
  });

  await prisma.partySignal.createMany({
    data: [
      { partyId: inBJP.id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.95, sourceType: 'MANIFESTO', sourceRef: 'BJP-2024' },
      { partyId: inBJP.id, featureId: features.find(f => f.key === 'tech_cooperation')!.id, magnitude: 0.7, sourceType: 'POLICY', sourceRef: 'BJP-TECH-2024' },
      { partyId: inINC.id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.9, sourceType: 'MANIFESTO', sourceRef: 'INC-2024' },
      { partyId: inINC.id, featureId: features.find(f => f.key === 'human_rights')!.id, magnitude: 0.85, sourceType: 'POLICY', sourceRef: 'INC-HR-2024' }
    ]
  });

  await prisma.powerBalanceSnapshot.create({
    data: {
      countryId: countries[8].id,
      dominantPartyId: inBJP.id,
      dominantShare: 0.63,
      weakerPartyId: inINC.id,
      weakerShare: 0.37,
      notes: 'BJP-led NDA coalition with comfortable majority'
    }
  });

  // Add a few more countries with basic data
  const brPT = await prisma.party.create({
    data: { countryId: countries[6].id, name: 'Workers Party', abbreviation: 'PT', ideologyTag: 'Left-wing' }
  });

  await prisma.actionSignal.createMany({
    data: [
      { countryId: countries[6].id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.8, sourceType: 'GOVERNANCE', sourceRef: 'BR-GOV-2024' },
      { countryId: countries[6].id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.8, sourceType: 'POLICY', sourceRef: 'BR-REGIONAL-2024' },
      { countryId: countries[6].id, featureId: features.find(f => f.key === 'climate_policy')!.id, magnitude: 0.6, sourceType: 'CLIMATE', sourceRef: 'BR-CLIMATE-2024' }
    ]
  });

  await prisma.partySignal.createMany({
    data: [
      { partyId: brPT.id, featureId: features.find(f => f.key === 'democracy')!.id, magnitude: 0.85, sourceType: 'MANIFESTO', sourceRef: 'PT-2024' },
      { partyId: brPT.id, featureId: features.find(f => f.key === 'regional_autonomy')!.id, magnitude: 0.85, sourceType: 'POLICY', sourceRef: 'PT-REGIONAL-2024' }
    ]
  });

  await prisma.powerBalanceSnapshot.create({
    data: {
      countryId: countries[6].id,
      dominantPartyId: brPT.id,
      dominantShare: 1.0,
      notes: 'PT leads government'
    }
  });

  console.log('✅ Seed completed successfully');

  return {
    message: 'Database seeded successfully',
    counts: {
      features: features.length,
      templates: 3,
      countries: countries.length,
      parties: await prisma.party.count(),
      actionSignals: await prisma.actionSignal.count(),
      partySignals: await prisma.partySignal.count(),
      powerBalances: await prisma.powerBalanceSnapshot.count()
    }
  };
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(result => {
      console.log(result);
      process.exit(0);
    })
    .catch(error => {
      console.error('Seed failed:', error);
      process.exit(1);
    });
}
