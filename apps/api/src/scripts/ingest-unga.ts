import { ingestUNGA } from '../services/ingest-unga';

// Parse command line arguments
const args = process.argv.slice(2);
const params: any = { skipDownload: true }; // Use synthetic data for MVP

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--years' && args[i + 1]) {
    // Parse years: --years 2020,2021,2022 or --years 2020..2024
    const yearArg = args[i + 1];
    if (yearArg.includes('..')) {
      const [start, end] = yearArg.split('..').map(Number);
      params.years = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    } else {
      params.years = yearArg.split(',').map(Number);
    }
    i++;
  }
}

console.log('🌐 UNGA Voting Data Ingestion');
console.log('================================\n');

ingestUNGA(params)
  .then(result => {
    console.log('\n✅ Ingestion successful!');
    console.log(`   Source Run ID: ${result.sourceRunId}`);
    console.log(`   Signals Created: ${result.signalsCreated}`);
    console.log(`   Country-Years: ${result.countryYears}`);
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Ingestion failed:', error.message);
    process.exit(1);
  });
