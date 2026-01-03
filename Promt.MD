# Coding Agent Prompt — Geopolitical Alignment Map (Vite + React TSX + Node.js + TypeScript)

You are my coding agent. Build a scalable **prototype** web app that visualizes country alignment and internal political dynamics.

## High-level concept (must match)
Each country has **two analysis modes**:

### Mode A — Real-World Alignment (Actions-Based)
Compute how closely a country’s **observable actions** align with four categories:
1) U.S. policy template alignment  
2) China policy template alignment  
3) Israel policy template alignment  
4) Independent alignment (does not match any of the above)

Actions examples: UN voting, treaties/alliances, sanctions, military cooperation, trade agreements, diplomatic behavior, constitutional principles, foreign-policy decisions.

### Mode B — Internal Political Landscape (Intent-Based)
Analyze major political parties/power blocs inside each country.  
For each party compute the same four alignments, based on **policy positions** (not speeches): proposed laws, voting records, stated foreign-policy goals, constitutional reform proposals, alliances they support/oppose.

### Power Balance Scale
For each country show a power-balance bar:
- dominant party/ruling bloc vs weaker party/opposition bloc  
Reflect leverage: control of executive/legislature, ability to pass/block laws, influence over foreign policy, institutional power.

### Automatic Map Color-Coding
World map colors each country based on the **highest Mode A alignment** (US / China / Israel / Independent).

### Country-Level View (on click)
Show:
- Mode A percentages
- Mode B party-by-party percentages
- power-balance bar
- “actions vs intentions” comparison (explain where they differ)

### Purpose / guardrails
The app is **not** deciding “truth” or taking sides. It is a structured way to organize data and compute scores from defined inputs.

---

# Deliverable
A working prototype with:
- **Frontend**: Vite + React + TypeScript (TSX)
- **Backend**: Node.js + TypeScript API
- **Database**: Postgres via Docker (prototype can seed minimal data)
- **Scoring engine**: deterministic, testable module
- **Map UI**: clickable countries, automatic color coding, details panel
- **Seed data**: small curated dataset for 8–12 countries + 2–5 parties each so the UI is demonstrably functional

Also provide:
- clear README
- scripts to run locally
- basic tests for scoring

---

# 0) Local prerequisites (tell me exactly what to install)
Assume macOS/Linux.

## Required
- Node.js LTS (recommend 20+)
- pnpm (preferred) or npm
- Docker Desktop (for Postgres)

## Nice-to-have
- Make (optional)

---

# 1) Architecture (must follow)
Monorepo with two packages:
- `apps/web` (Vite React TSX)
- `apps/api` (Node TS API)
- `packages/scoring` (pure TS scoring library used by the API)
- `packages/shared` (shared types/zod schemas)

Use a single lockfile at repo root (pnpm workspaces).

### Tech choices (use these unless you have a strong reason)
Frontend:
- React + Vite + TypeScript
- TanStack Query for server state
- Zustand (or React Context) for UI state
- Map rendering: choose ONE:
  - Option A: `react-simple-maps` + topojson
  - Option B: `maplibre-gl` (heavier, more scalable later)
Pick Option A for fastest prototype.

Backend:
- Fastify (preferred) OR Express (ok)
- Zod for validation
- Prisma ORM
- Postgres DB

---

# 2) Data model (design + implement in Prisma)
Create entities that map cleanly to the concept:

## Core entities
- Country
  - id, iso2, iso3, name, region, lastComputedAt
- Party
  - id, countryId, name, abbreviation, ideologyTag (optional)
- PowerBalanceSnapshot
  - id, countryId, date
  - dominantPartyId, dominantShare (0–1)
  - weakerPartyId, weakerShare (0–1)
  - notes (text)
- PolicyTemplate
  - id, key: `US` | `CHINA` | `ISRAEL`
  - name, version, description
- Feature
  - id, key (string), description
- TemplateWeight
  - templateId, featureId, weight (float)

## Observations / inputs
- ActionSignal (Mode A input)
  - id, countryId, date, sourceType, sourceRef (string)
  - featureId
  - magnitude (float 0–1)  // strength of signal
  - direction (optional: -1..1) if needed
  - notes
- PartySignal (Mode B input)
  - id, partyId, date, sourceType, sourceRef
  - featureId
  - magnitude (0–1)
  - notes

## Computed outputs
- CountryScoreSnapshot
  - id, countryId, date
  - mode: `A`
  - usScore, chinaScore, israelScore, independentScore (0–100)
  - topAlignment: enum
  - explainJson (json) // per-feature contributions
- PartyScoreSnapshot
  - id, partyId, date
  - mode: `B`
  - usScore, chinaScore, israelScore, independentScore
  - explainJson (json)

### Notes
- Independent alignment is computed as “distance from all templates” (details below).
- Snapshots allow historical scoring later. For prototype, compute “latest only”.

---

# 3) Scoring approach (implement in `packages/scoring`)
Implement a deterministic alignment method that:
- uses the same feature space for templates + signals
- outputs normalized percentages
- can provide explanations (top contributing features)

## Canonical approach (implement this)
Represent:
- each template as a vector `T` over features (weights can be negative or positive)
- each country (Mode A) as a vector `C` built from ActionSignals
- each party (Mode B) as vector `P` built from PartySignals

### Build the observation vector
For a given country/party:
- Aggregate signals by feature for a date range (prototype: last 365 days or “all seed data”)
- For each feature: `obs[feature] = clamp(sum(magnitude * direction?), -1, 1)`
If you don’t use direction, keep it 0..1.

### Similarity
Compute cosine similarity between obs vector and template vector:
- `sim = cosine(obs, template)`
Normalize to 0..1.

### Independent score
Independent should be highest when similarity to all templates is low.
Implement:
- `ind = 1 - max(simUS, simChina, simIsrael)`
Clamp 0..1.

### Convert to percentages
Convert the four values into a 0–100 distribution that sums to 100:
- raw = [simUS, simChina, simIsrael, ind]
- if sumRaw == 0, return [0,0,0,100] (fully independent)
- pct = raw / sumRaw * 100

### Explainability
Return:
- top N feature contributions per template score (e.g., dot-product components)
- for Independent, explain as “low similarity to templates” + show maxSim

### Tests (must write)
- vector building correctness
- cosine similarity correctness
- normalization sums to 100 with sane edge cases

---

# 4) Backend API (implement in `apps/api`)
Create endpoints:

## Public
- GET `/health`
- GET `/countries`
  - returns list with iso3, name, region
  - latest Mode A scores + topAlignment (for map coloring)
- GET `/countries/:iso3`
  - Mode A snapshot
  - Mode B: parties + snapshots
  - power balance snapshot
  - computed “gap” summary (difference between Mode A and dominant party Mode B)
- GET `/templates`
  - list templates + version

## Prototype admin (no real auth needed initially; but isolate routes)
- POST `/admin/seed` (idempotent)
- POST `/admin/recompute`
  - recompute snapshots from DB signals using scoring engine

### Implementation notes
- Use zod validation for params
- Use Prisma for DB reads/writes
- Keep scoring inside `packages/scoring` and call it from API services
- Provide `services/computeScores.ts` that:
  - loads features/templates
  - builds vectors from signals
  - writes snapshots transactionally

---

# 5) Frontend UI (implement in `apps/web`)
## Pages
- `/` main map view + left controls + right details panel
- `/about` short description + methodology + disclaimer

## UI components
- WorldMap
  - render countries from topojson
  - color by topAlignment from `/countries`
  - on click: fetch `/countries/:iso3` and open CountryDrawer
- ModeToggle (A vs B)
  - Default to showing Mode A at the top, but CountryDrawer has tabs:
    - “Actions (Mode A)”
    - “Parties (Mode B)”
- AlignmentBars
  - 4 bars: US / China / Israel / Independent with percentages
- PowerBalanceBar
  - dominant vs weaker (percent split)
- GapExplainer
  - show:
    - Mode A topAlignment + %
    - dominant party’s Mode B topAlignment + %
    - “gap” text computed server-side + top reasons from explainJson

## Data fetching
- TanStack Query:
  - `useCountries()` for map
  - `useCountryDetails(iso3)` for drawer
- Cache results; staleTime 60s prototype

## Styling
- Keep simple and clean; minimal dependencies
- Use CSS modules or Tailwind (pick one; default Tailwind)

---

# 6) Seed dataset (must include)
Provide seed data sufficient to demonstrate:
- different top alignments across countries
- at least one country where Mode A differs from dominant party Mode B
- 2–5 parties per country for at least 6 countries
- power balance snapshots for each seeded country
- 20–50 features total (prototype: 12–20 features is fine)
- 3 templates (US/China/Israel) with feature weights

Seed sources can be “synthetic but plausible” as long as it’s labeled as prototype seed and stored as notes.
The system must work with real data later.

Implement seed in API:
- `POST /admin/seed` loads features, templates, countries, parties, signals, power balance
- Then `POST /admin/recompute` to compute snapshots

---

# 7) Step-by-step: exact commands to create and run
In the final output, include a section “Local setup” with commands:

## Repo creation
- init pnpm workspace
- create Vite app
- create API app
- add packages
- install deps

## DB
- docker compose for postgres
- prisma init + migrate
- seed + recompute

## Run
- dev: web and api concurrently
- env vars documented

Use `.env.example` for both web and api.

---

# 8) Deployment-ready considerations (prototype level)
- CORS config for API
- Environment-based config
- Basic logging
- Input validation everywhere
- Rate limit optional (skip if time)

---

# 9) Output format from you (the agent)
When you respond, provide:
1) Final repo file tree
2) Key code files (full contents) for:
   - scoring engine
   - computeScores service
   - prisma schema
   - seed script/service
   - map component + drawer UI
3) README with setup commands
4) Notes on how to extend to real data ingestion (CSV import, ETL jobs)

---

# 10) Non-negotiable constraints
- All scores must be reproducible from stored signals + templates
- Independent score must be computed (not manually assigned)
- Map colors must reflect Mode A topAlignment only
- Country view must show Mode A, Mode B, power balance, and gap comparison
- Keep modules separated: web never computes scores; API does; scoring library is shared

---

# Suggested initial milestones (implement in order)
1) Monorepo scaffolding + Docker Postgres + Prisma migrations
2) Seed endpoint + recompute endpoint + scoring library tests
3) `/countries` + `/countries/:iso3` endpoints
4) Web map view + country drawer
5) Explainability + gap summary
6) Polish + README

Begin implementation now.
