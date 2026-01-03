# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A geopolitical alignment visualization system that analyzes countries through two modes:
- **Mode A (Actions)**: Observable state behavior (UN votes, treaties, military cooperation)
- **Mode B (Intentions)**: Political party policy positions and voting records

Uses vector-based cosine similarity to compute alignment with US, China, and Israel policy templates, plus an Independent score.

## Development Commands

### Initial Setup
```bash
pnpm install                    # Install all dependencies
pnpm db:start && sleep 10       # Start PostgreSQL in Docker
pnpm db:migrate                 # Run Prisma migrations
pnpm db:seed                    # Seed database with prototype data
pnpm db:recompute               # Compute alignment scores
```

### Daily Development
```bash
pnpm dev                        # Start both API (3001) and web (5173) servers in parallel
pnpm db:start                   # Start database if not running
pnpm db:stop                    # Stop database
```

### Database Operations
```bash
# From repo root:
pnpm db:migrate                 # Run new migrations
pnpm db:seed                    # Re-seed database (clears existing data)
pnpm db:recompute               # Recompute all alignment scores from signals

# From apps/api/:
pnpm db:studio                  # Open Prisma Studio GUI
pnpm prisma migrate dev --name <name>  # Create new migration
pnpm prisma generate            # Regenerate Prisma client
```

### Testing
```bash
# Scoring engine tests:
cd packages/scoring
pnpm build && pnpm test         # Run vector and scoring algorithm tests

# API manual testing:
curl http://localhost:3001/health
curl http://localhost:3001/countries | jq
curl http://localhost:3001/countries/GBR | jq
```

### Building
```bash
pnpm build                      # Build all packages
pnpm clean                      # Clean all build outputs
```

## Architecture

### Monorepo Structure (pnpm workspaces)
```
apps/api/          → Backend (Fastify + Prisma + PostgreSQL)
apps/web/          → Frontend (React + Vite + TanStack Query)
packages/scoring/  → Pure TS scoring library (cosine similarity)
packages/shared/   → Shared types and Zod schemas
```

**Dependency flow:**
- `apps/web` → `packages/shared`
- `apps/api` → `packages/shared`, `packages/scoring`
- `packages/scoring` → no dependencies (pure)

### Key Architectural Patterns

**1. Snapshot Pattern**
Scores are computed and stored in `CountryScoreSnapshot` and `PartyScoreSnapshot` tables rather than calculated on-demand. This enables:
- Historical tracking
- Performance (no recomputation per request)
- Audit trail

**2. Signal Aggregation**
Raw observations (`ActionSignal`, `PartySignal`) are aggregated into vectors, then scored against template vectors using cosine similarity.

**3. Separation of Concerns**
- Frontend never computes scores
- API calls scoring library (`packages/scoring`)
- Scoring library is pure functions with no I/O

### Critical Data Flow

```
1. Seed → Creates Features, Templates, Countries, Parties, Signals
2. Recompute → Aggregates Signals → Computes similarity → Stores Snapshots
3. API → Reads latest Snapshots → Returns to frontend
4. Frontend → Displays map + details
```

## Scoring Algorithm

Located in `packages/scoring/src/scoring.ts`:

1. **Build observation vector** from signals (sum and clamp to [-1, 1])
2. **Compute cosine similarity** with each template vector
3. **Calculate independent score**: `1 - max(simUS, simChina, simIsrael)`
4. **Normalize to percentages** that sum to 100%

**Template vectors** are defined in seed data via `TemplateWeight` (feature → weight mappings).

**Critical:** Independent score is NOT manually assigned—it's computed as inverse of maximum template similarity.

## Database Schema (Prisma)

**Core entities:**
- `Country` - Countries with ISO codes
- `Party` - Political parties per country
- `Feature` - Policy dimensions (democracy, trade, etc.)
- `PolicyTemplate` - US/China/Israel templates
- `TemplateWeight` - Feature weights per template
- `ActionSignal` - Observable country actions (Mode A input)
- `PartySignal` - Party policy positions (Mode B input)
- `CountryScoreSnapshot` - Computed Mode A scores
- `PartyScoreSnapshot` - Computed Mode B scores
- `PowerBalanceSnapshot` - Party power distribution

**Important:** Changing `schema.prisma` requires:
```bash
pnpm db:migrate  # Creates migration
pnpm db:generate # Regenerates client
```

## Frontend Architecture

**State management:**
- Server state: TanStack Query (`useCountries`, `useCountryDetails`)
- UI state: React `useState` (selected country, active tab)

**Map rendering:**
- Uses `react-simple-maps` with world-atlas topojson
- Countries matched by **name** (not ISO codes—topojson uses names)
- Color-coded by Mode A `topAlignment`

**API integration:**
- Vite proxy: `/api/*` → `http://localhost:3001`
- Environment: Set `VITE_API_URL=/api` in `apps/web/.env`

## Common Modifications

### Adding a New Country
Edit `apps/api/src/scripts/seed.ts`:
1. Add country to `prisma.country.create()`
2. Create parties
3. Create action signals (for Mode A)
4. Create party signals (for Mode B)
5. Create power balance snapshot
6. Run `pnpm db:seed && pnpm db:recompute`

### Adding a New Feature
1. Add feature in seed: `prisma.feature.create({ key: '...', description: '...' })`
2. Add template weights for US/China/Israel
3. Create signals referencing the new feature
4. Recompute scores

### Modifying Scoring Algorithm
1. Edit `packages/scoring/src/scoring.ts` or `vector.ts`
2. Update tests in `*.test.ts`
3. Run `cd packages/scoring && pnpm build && pnpm test`
4. Rebuild and recompute: `pnpm build && pnpm db:recompute`

### Adding API Endpoints
1. Create route file in `apps/api/src/routes/`
2. Register in `apps/api/src/routes/index.ts`
3. Add service logic in `apps/api/src/services/`
4. Update shared types in `packages/shared/src/types.ts`

## Important Constraints

1. **Scores must be reproducible** - Same signals + templates → same scores
2. **Independent score must be computed** - Never manually assign
3. **Map colors reflect Mode A only** - Not Mode B or blended
4. **Country detail must show both modes** - Actions, Parties, Power Balance, Gap
5. **Frontend never computes scores** - Only displays pre-computed snapshots

## Environment Variables

**API (`apps/api/.env`):**
```
DATABASE_URL=postgresql://geomap:geomap_dev_password@localhost:5432/geomap
PORT=3001
HOST=0.0.0.0
NODE_ENV=development
```

**Web (`apps/web/.env`):**
```
VITE_API_URL=/api
```

## Troubleshooting

**Database connection failed:**
```bash
pnpm db:stop && pnpm db:start && sleep 10
```

**Map shows all gray (no colors):**
- Check `VITE_API_URL=/api` in `apps/web/.env`
- Verify proxy works: `curl http://localhost:5173/api/countries`
- Ensure scores computed: `pnpm db:recompute`
- Check browser console for errors

**Prisma client out of sync:**
```bash
cd apps/api && pnpm prisma generate
```

**Port already in use:**
```bash
lsof -i :3001  # or :5173
kill <PID>
```

## Extension Points

**Real data integration:** Replace seed script with ETL jobs that fetch from:
- UN voting API
- Trade databases
- Treaty registries
- Party manifesto analysis (NLP)

**Historical tracking:** Modify `db:recompute` to create dated snapshots instead of replacing.

**Custom templates:** Allow users to create their own policy templates with custom feature weights.

**Additional modes:** Add Mode C (economic alignment), Mode D (cultural alignment), etc.
