# Geopolitical Alignment Map

A scalable web application that visualizes country alignment and internal political dynamics through two analysis modes: **Actions-Based** (Mode A) and **Intent-Based** (Mode B).

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
- [Usage](#usage)
- [Testing](#testing)
- [How It Works](#how-it-works)
- [Extending the System](#extending-the-system)
- [Project Structure](#project-structure)

## Overview

This application provides a structured framework for analyzing geopolitical alignment by:

### Mode A: Real-World Alignment (Actions-Based)
Computes how closely a country's **observable actions** align with policy templates:
- UN voting patterns
- Treaties and alliances
- Trade agreements
- Military cooperation
- Diplomatic behavior
- Sanctions compliance

### Mode B: Internal Political Landscape (Intent-Based)
Analyzes major political parties based on **policy positions**:
- Legislative voting records
- Policy proposals
- Foreign policy positions
- Constitutional reform proposals

### Key Features
- **Interactive world map** with automatic color-coding by Mode A alignment
- **Country-level detail view** showing both modes, power balance, and gap analysis
- **Vector-based scoring engine** using cosine similarity
- **Deterministic and reproducible** scores from stored signals
- **Explainability** showing top contributing features for each alignment

## Architecture

Monorepo structure with pnpm workspaces:

```
geomap/
├── apps/
│   ├── web/          # Vite + React + TypeScript frontend
│   └── api/          # Node.js + Fastify + Prisma backend
└── packages/
    ├── shared/       # Shared types and Zod schemas
    └── scoring/      # Pure TypeScript scoring library
```

### Tech Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build tool)
- TanStack Query (server state)
- react-simple-maps (map rendering)
- Tailwind CSS (styling)

**Backend:**
- Fastify (web framework)
- Prisma (ORM)
- PostgreSQL (database)
- Zod (validation)

**Scoring:**
- Pure TypeScript
- Vector-based cosine similarity
- Node.js native test runner

## Prerequisites

### Required

1. **Node.js 20+**
   ```bash
   # Using nvm (recommended)
   nvm install 20
   nvm use 20

   # Or download from https://nodejs.org/
   ```

2. **pnpm 8+**
   ```bash
   npm install -g pnpm

   # Verify installation
   pnpm --version
   ```

3. **Docker Desktop**
   - macOS: https://docs.docker.com/desktop/install/mac-install/
   - Linux: https://docs.docker.com/desktop/install/linux-install/

   ```bash
   # Verify installation
   docker --version
   docker compose version
   ```

### Nice to Have

- **Make** (optional, for convenience commands)
  ```bash
  # macOS (via Xcode Command Line Tools)
  xcode-select --install
  ```

## Local Setup

### Step 1: Clone and Install Dependencies

```bash
# Navigate to the project directory
cd /Users/jonathanborge/Downloads/GeoMap

# Install all dependencies (this will install deps for all packages)
pnpm install
```

### Step 2: Start the Database

```bash
# Start PostgreSQL in Docker
pnpm db:start

# Wait for database to be ready (should take ~10 seconds)
# You can check with:
docker ps
```

### Step 3: Setup Environment Files

```bash
# API environment
cp apps/api/.env.example apps/api/.env

# Web environment
cp apps/web/.env.example apps/web/.env
```

The defaults should work for local development. If needed, edit:
- `apps/api/.env` - Database connection and API config
- `apps/web/.env` - API URL for frontend

### Step 4: Database Migration

```bash
# Generate Prisma client and run migrations
pnpm db:migrate
```

You'll be prompted to name the migration. You can use: `init`

### Step 5: Seed the Database

```bash
# Load features, templates, countries, parties, and signals
pnpm db:seed

# Compute alignment scores
pnpm db:recompute
```

You should see output showing:
- 15 features created
- 3 templates created
- 10 countries created
- Multiple parties and signals created
- Scores computed for all countries and parties

### Step 6: Start Development Servers

```bash
# Start both frontend and backend in parallel
pnpm dev
```

This will start:
- **API server** at http://localhost:3001
- **Web app** at http://localhost:5173

Open http://localhost:5173 in your browser to see the application.

## Usage

### Viewing the Map

1. The world map displays countries colored by their Mode A (actions-based) alignment:
   - **Blue** = US-aligned
   - **Red** = China-aligned
   - **Light Blue** = Israel-aligned
   - **Gray** = Independent

2. Click any highlighted country to open the detail drawer

### Country Details

The detail drawer has two tabs:

**Actions (Mode A):**
- Alignment percentages based on observable actions
- Visual bars showing distribution across all templates
- Primary alignment indicator

**Parties (Mode B):**
- Individual party alignment scores
- Power balance visualization
- Actions vs Intentions gap analysis

### Understanding the Gap

The "Actions vs Intentions" section highlights when:
- A country's observable actions differ from its dominant party's policy positions
- This may indicate constraints on policy implementation
- External pressures or coalition dynamics

## Testing

### Run Scoring Engine Tests

```bash
# Navigate to scoring package
cd packages/scoring

# Build and run tests
pnpm build && pnpm test
```

Tests cover:
- Vector operations (dot product, magnitude, cosine similarity)
- Signal aggregation and clamping
- Score normalization (sum to 100%)
- Edge cases (empty signals, zero vectors)

### Manual API Testing

```bash
# Health check
curl http://localhost:3001/health

# List countries
curl http://localhost:3001/countries | jq

# Get country details
curl http://localhost:3001/countries/GBR | jq

# List templates
curl http://localhost:3001/templates | jq
```

## How It Works

### Scoring Methodology

1. **Feature Vector Representation**
   - Each policy template (US, China, Israel) is a weighted vector over features
   - Countries/parties are observation vectors built from aggregated signals

2. **Signal Aggregation**
   ```typescript
   // For each feature, sum signals and clamp to [-1, 1]
   obs[feature] = clamp(sum(magnitude * direction), -1, 1)
   ```

3. **Similarity Computation**
   ```typescript
   // Cosine similarity, normalized to [0, 1]
   similarity = (dotProduct(obs, template) / (||obs|| * ||template||) + 1) / 2
   ```

4. **Independent Score**
   ```typescript
   // High when dissimilar to all templates
   independent = 1 - max(simUS, simChina, simIsrael)
   ```

5. **Normalization**
   ```typescript
   // Convert to percentages summing to 100
   scores = [simUS, simChina, simIsrael, independent]
   percentages = (scores / sum(scores)) * 100
   ```

### Data Flow

```
User Actions → ActionSignal/PartySignal (DB)
                    ↓
            Scoring Engine (packages/scoring)
                    ↓
        CountryScoreSnapshot/PartyScoreSnapshot (DB)
                    ↓
              API Endpoints
                    ↓
            Frontend Display
```

### Explainability

For each alignment score, the system provides:
- Top N feature contributions (by dot product magnitude)
- Similarity values before normalization
- For independent scores: maximum similarity to any template

## Extending the System

### Adding New Countries

Option 1: Via Seed Script
```typescript
// Edit apps/api/src/scripts/seed.ts
const newCountry = await prisma.country.create({
  data: { iso2: 'XX', iso3: 'XXX', name: 'New Country', region: 'Region' }
});
```

Option 2: Import from CSV (to implement)
```typescript
// Future: apps/api/src/scripts/import-csv.ts
import { parse } from 'csv-parse';
// Parse CSV with columns: iso3, name, region, ...
// Create ActionSignals from CSV data
```

### Adding New Features

```typescript
// Add to seed.ts or create migration
await prisma.feature.create({
  data: {
    key: 'new_feature',
    description: 'Description of new policy feature'
  }
});

// Add weights to templates
await prisma.templateWeight.create({
  data: {
    templateId: usTemplate.id,
    featureId: newFeature.id,
    weight: 0.7  // -1 to 1
  }
});
```

### Real Data Ingestion

To move from prototype to production:

1. **UN Voting Data**
   ```typescript
   // ETL pipeline: UN voting records → ActionSignals
   // Weight by vote importance, compute alignment
   ```

2. **Trade Data**
   ```typescript
   // Import trade volumes, agreements → ActionSignals
   // Normalize by GDP, trade partner concentration
   ```

3. **Treaty/Alliance Data**
   ```typescript
   // Parse treaty databases → ActionSignals
   // Weight by treaty type, duration
   ```

4. **Party Manifesto Analysis**
   ```typescript
   // NLP on party manifestos → PartySignals
   // Extract policy positions, weight by prominence
   ```

5. **Automated Recomputation**
   ```typescript
   // Cron job or event-driven
   setInterval(async () => {
     await recomputeScores();
   }, 24 * 60 * 60 * 1000); // Daily
   ```

### API Rate Limiting

```typescript
// Add to apps/api/src/index.ts
import rateLimit from '@fastify/rate-limit';

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute'
});
```

## Project Structure

```
geomap/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   └── schema.prisma          # Database schema
│   │   └── src/
│   │       ├── config/
│   │       │   └── env.ts             # Environment validation
│   │       ├── db/
│   │       │   └── client.ts          # Prisma client
│   │       ├── routes/
│   │       │   ├── countries.ts       # Country endpoints
│   │       │   ├── templates.ts       # Template endpoints
│   │       │   └── admin.ts           # Admin endpoints
│   │       ├── services/
│   │       │   ├── country.service.ts # Country logic
│   │       │   └── compute.service.ts # Score computation
│   │       ├── scripts/
│   │       │   ├── seed.ts            # Database seeding
│   │       │   └── recompute.ts       # Score recomputation
│   │       └── index.ts               # API entry point
│   │
│   └── web/
│       └── src/
│           ├── api/
│           │   └── client.ts          # API client
│           ├── components/
│           │   ├── MapView.tsx        # World map
│           │   ├── CountryDrawer.tsx  # Detail drawer
│           │   ├── AlignmentBars.tsx  # Score visualization
│           │   └── PowerBalanceBar.tsx
│           ├── hooks/
│           │   └── useCountries.ts    # React Query hooks
│           ├── utils/
│           │   └── colors.ts          # Color utilities
│           └── App.tsx                # Main app
│
└── packages/
    ├── scoring/
    │   └── src/
    │       ├── vector.ts              # Vector operations
    │       ├── scoring.ts             # Alignment computation
    │       ├── vector.test.ts         # Vector tests
    │       └── scoring.test.ts        # Scoring tests
    │
    └── shared/
        └── src/
            ├── types.ts               # Shared TypeScript types
            └── schemas.ts             # Zod validation schemas
```

## Database Schema

Key entities:

- **Country** - ISO codes, name, region
- **Party** - Political parties per country
- **Feature** - Policy features (democracy, trade, etc.)
- **PolicyTemplate** - US, China, Israel templates
- **TemplateWeight** - Feature weights per template
- **ActionSignal** - Observable country actions
- **PartySignal** - Party policy positions
- **CountryScoreSnapshot** - Computed Mode A scores
- **PartyScoreSnapshot** - Computed Mode B scores
- **PowerBalanceSnapshot** - Party power distribution

## Useful Commands

```bash
# Development
pnpm dev                    # Start all dev servers
pnpm build                  # Build all packages
pnpm test                   # Run all tests
pnpm clean                  # Clean build outputs

# Database
pnpm db:start               # Start PostgreSQL
pnpm db:stop                # Stop PostgreSQL
pnpm db:migrate             # Run migrations
pnpm db:seed                # Seed database
pnpm db:recompute           # Recompute scores
docker exec -it geomap-postgres psql -U geomap  # Access DB CLI

# Individual packages
cd packages/scoring && pnpm test    # Test scoring engine
cd apps/api && pnpm dev             # Run API only
cd apps/web && pnpm dev             # Run web only
```

## Troubleshooting

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps

# Restart database
pnpm db:stop
pnpm db:start

# View logs
docker logs geomap-postgres
```

### Port Conflicts

If ports 3001 or 5173 are in use:

```bash
# Find process using port
lsof -i :3001
lsof -i :5173

# Kill process or change ports in .env files
```

### Prisma Issues

```bash
# Regenerate Prisma client
cd apps/api
pnpm prisma generate

# Reset database (WARNING: deletes all data)
pnpm prisma migrate reset
```

## License

Prototype for demonstration purposes. Not for production use.

## Disclaimer

This is a **prototype** with synthesized data for demonstration. The system provides a structured framework for analyzing geopolitical alignment but does not claim objective truth. All scores are computed deterministically from defined inputs and templates.
