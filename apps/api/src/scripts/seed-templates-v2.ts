import { prisma } from '../db/client';

/**
 * Seed versioned policy templates with official references
 * These templates are not "truth" or endorsements - they are structured,
 * versioned abstractions used to compute similarity from defined features.
 */
export async function seedTemplateVersions() {
  console.log('🏛️  Seeding versioned policy templates...');

  // Clear existing template versions
  await prisma.templateVersion.deleteMany();

  // =========================================================================
  // United States Template (Version: 2025-12)
  // =========================================================================
  const usTemplate = await prisma.templateVersion.create({
    data: {
      templateKey: 'US',
      version: '2025-12',
      name: 'United States Foreign Policy Template',
      description: `Encodes feature profile reflecting official US strategic priorities as presented
in the White House National Security Strategy and related official publications. This template models
expected correlates: higher UNGA vote agreement with US, higher military/security cooperation with US
and allied blocs, higher trade integration with US, and alignment with US-led sanctions regimes.`,
      isActive: true,
      references: {
        primary: [
          {
            title: 'National Security Strategy 2025',
            url: 'https://www.whitehouse.gov/wp-content/uploads/2025/12/2025-National-Security-Strategy.pdf',
            date: '2025-12'
          }
        ]
      },
      weightsJson: {
        // UN voting alignment
        un_voting_alignment_us: 0.30,
        un_voting_alignment_china: -0.15,
        un_voting_alignment_israel: 0.10,

        // Trade integration
        trade_integration_us: 0.15,
        trade_integration_china: -0.10,
        trade_integration_israel: 0.05,

        // Security cooperation
        security_cooperation_us: 0.25,

        // Governance and institutions
        democracy_institutions: 0.10,
        human_rights_protection: 0.05,
        state_economic_control: -0.05,

        // Strategic positioning
        strategic_autonomy: -0.10,
        multilateral_engagement: 0.08,
        sovereignty_emphasis: -0.05,
        regional_integration: 0.05,
        sanctions_coordination: 0.12
      }
    }
  });

  console.log(`  ✓ Created US template (${usTemplate.version})`);

  // =========================================================================
  // China Template (Version: 2024-06)
  // =========================================================================
  const chinaTemplate = await prisma.templateVersion.create({
    data: {
      templateKey: 'CHINA',
      version: '2024-06',
      name: 'China Foreign Policy Template',
      description: `Encodes feature profile reflecting official Chinese foreign policy framing around
sovereignty/non-interference and China's global security/development initiatives. Expected correlates
include higher UNGA vote agreement with China, higher trade dependency with China, signals consistent
with sovereignty/non-interference framing, and lower propensity to mirror US/EU sanctions regimes.`,
      isActive: true,
      references: {
        primary: [
          {
            title: 'Carrying Forward the Five Principles of Peaceful Coexistence',
            url: 'https://www.fmprc.gov.cn/eng/xw/zyjh/202406/t20240628_11443852.html',
            date: '2024-06-28',
            source: 'PRC Ministry of Foreign Affairs'
          },
          {
            title: 'The Global Security Initiative Concept Paper',
            url: 'https://en.chinadiplomacy.org.cn/pdf/The_Global_Security_Initiative_Concept_Paper.pdf',
            source: 'China Diplomacy'
          }
        ]
      },
      weightsJson: {
        // UN voting alignment
        un_voting_alignment_us: -0.20,
        un_voting_alignment_china: 0.30,
        un_voting_alignment_israel: -0.05,

        // Trade integration
        trade_integration_us: -0.10,
        trade_integration_china: 0.25,
        trade_integration_israel: 0.02,

        // Security cooperation
        security_cooperation_us: -0.10,

        // Governance and institutions
        democracy_institutions: -0.05,
        human_rights_protection: -0.05,
        state_economic_control: 0.10,

        // Strategic positioning
        strategic_autonomy: 0.05,
        multilateral_engagement: 0.08,
        sovereignty_emphasis: 0.15,
        regional_integration: 0.10,
        sanctions_coordination: -0.15
      }
    }
  });

  console.log(`  ✓ Created China template (${chinaTemplate.version})`);

  // =========================================================================
  // Israel Template (Version: 1969-12 + maintained)
  // =========================================================================
  const israelTemplate = await prisma.templateVersion.create({
    data: {
      templateKey: 'ISRAEL',
      version: '1969-12-maintained',
      name: 'Israel Foreign Policy Template',
      description: `Models a posture aligned with Israeli government foreign-policy priorities.
Unlike US/China, this is treated as a "policy posture template," not a hegemonic bloc. Expected
correlates include higher UNGA vote agreement with Israel, security/counterterror cooperation
indicators, and positions supportive of Israel in key multilateral votes.`,
      isActive: true,
      references: {
        primary: [
          {
            title: 'Basic Foreign Policy Principles of the Government of Israel',
            url: 'https://www.gov.il/en/Departments/General/11-basic-foreign-policy-principles-of-the-government-of-israel-15-december-1969',
            date: '1969-12-15',
            source: 'Government of Israel'
          },
          {
            title: 'Basic Laws Index',
            url: 'https://main.knesset.gov.il/en/activity/pages/basiclaws.aspx',
            source: 'Knesset (institutional context)'
          }
        ]
      },
      weightsJson: {
        // UN voting alignment
        un_voting_alignment_us: 0.10,
        un_voting_alignment_china: -0.08,
        un_voting_alignment_israel: 0.45,

        // Trade integration
        trade_integration_us: 0.08,
        trade_integration_china: 0.02,
        trade_integration_israel: 0.05,

        // Security cooperation
        security_cooperation_us: 0.10,

        // Governance and institutions
        democracy_institutions: 0.05,
        human_rights_protection: 0.03,
        state_economic_control: 0.00,

        // Strategic positioning
        strategic_autonomy: 0.10,
        multilateral_engagement: 0.05,
        sovereignty_emphasis: 0.05,
        regional_integration: 0.07,
        sanctions_coordination: 0.05
      }
    }
  });

  console.log(`  ✓ Created Israel template (${israelTemplate.version})`);

  console.log('✅ Template versions seeded successfully');

  return {
    us: usTemplate,
    china: chinaTemplate,
    israel: israelTemplate
  };
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedTemplateVersions()
    .then(result => {
      console.log('\nSummary:');
      console.log(`  US Template: ${result.us.version}`);
      console.log(`  China Template: ${result.china.version}`);
      console.log(`  Israel Template: ${result.israel.version}`);
      process.exit(0);
    })
    .catch(error => {
      console.error('Seed templates failed:', error);
      process.exit(1);
    });
}
