# Real Data Integration Implementation Guide

## Status: Milestone 1 Foundation Complete ✅

This document tracks the implementation of real data integration for the Geopolitical Alignment Map.

---

## ✅ Completed (Foundation)

### 1. Database Schema (Prisma)
**Location:** `apps/api/prisma/schema.prisma`

Added models for real data integration:
- `SourceRun` - Tracks each ingestion run with status, params, stats
- `RawArtifact` - Stores raw data with content hash for provenance
- `CountrySignal` - Normalized country signals (UNGA votes, trade, etc.)
- `PartySignal2` - Normalized party signals (manifestos, voting records)
- `CountryFeatureSnapshot` - Derived feature vectors with confidence scores
- `PartyFeatureSnapshot` - Derived party feature vectors
- `TemplateVersion` - Versioned policy templates with official references

**Migration needed:**
```bash
cd apps/api
pnpm prisma migrate dev --name add_real_data_models
pnpm prisma generate
```

### 2. Signal-to-Feature Mapping System
**Location:** `packages/scoring/src/mappings/signal-to-feature.v1.yaml`

Defines how raw signals map to 15 policy features:
- UN voting alignment (US, China, Israel)
- Trade integration
- Security cooperation
- Democratic institutions
- Strategic autonomy
- And 10 more features

Includes:
- Transform functions (identity, negate, scale, sigmoid)
- Missing data strategies
- Confidence calculation rules

### 3. Template Versions with Official References
**Location:** `apps/api/src/scripts/seed-templates-v2.ts`

Created versioned templates based on official documents:
- **US Template (2025-12)**: Based on National Security Strategy
- **China Template (2024-06)**: Based on Five Principles of Peaceful Coexistence + Global Security Initiative
- **Israel Template (1969-12-maintained)**: Based on Basic Foreign Policy Principles

Each includes:
- Official document citations with URLs
- Explicit feature weights
- Justification for each weight

**To seed:**
```bash
pnpm seed:templates
```

### 4. UNGA Voting Ingestion (Milestone 1 Core)
**Location:** `apps/api/src/services/ingest-unga.ts`

Implements:
- Download/load UN General Assembly roll-call voting data
- Parse votes by country, resolution, session
- Compute agreement rates with US, China, Israel reference profiles
- Calculate abstention and attendance rates
- Store raw data in `RawArtifact`
- Create `CountrySignal` records
- Track ingestion in `SourceRun`

**Current status:** Uses synthetic data for testing. Real data integration requires:
- Download from Voeten's Dataverse: https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/LEJUQZ
- Parse CSV/Stata format
- Implement proper error handling

**To run:**
```bash
cd apps/api
pnpm ingest:unga --years 2020..2024
```

---

## 🚧 In Progress

### 5. Feature Builder Service
**Next task:** Create service to convert signals → feature snapshots

**What it needs to do:**
1. Load signals for a country/period from `CountrySignal`
2. Apply mappings from `signal-to-feature.v1.yaml`
3. Compute feature values using transforms
4. Calculate confidence score
5. Compute input hash for reproducibility
6. Store in `CountryFeatureSnapshot`

**Location (to create):** `apps/api/src/services/feature-builder.ts`

**Script (to create):** `apps/api/src/scripts/rebuild-features.ts`

**Command:** `pnpm rebuild:features --years 2020..2024`

---

## 📋 TODO (Milestone 1 Completion)

### 6. Update Scoring Service
**Task:** Modify compute service to use feature snapshots instead of raw signals

**Changes needed in:** `apps/api/src/services/compute.service.ts`
- Load `CountryFeatureSnapshot` instead of `ActionSignal`
- Use `TemplateVersion` instead of `PolicyTemplate`
- Include confidence in score snapshots
- Add provenance tracking

### 7. API Endpoints for Provenance
**New endpoints to add:**

```typescript
GET /sources
// Returns list of ingestion runs with status

GET /countries/:iso3/signals?year=2024
// Returns raw signals for debugging

GET /countries/:iso3/features?year=2024
// Returns feature snapshot with confidence

POST /admin/ingest/unga
// Trigger UNGA ingestion (admin only)
```

### 8. Frontend Updates
**Changes needed:**

1. **Data Coverage Indicators** (`apps/web/src/components/CountryDrawer.tsx`)
   - Show which data sources are available (UN votes ✓, Trade ✗, Parties ✗)
   - Display confidence score
   - Last updated timestamp

2. **Provenance Display**
   - Show top contributing signals with sources
   - Link to official documents/datasets

3. **Confidence Filtering**
   - Allow hiding countries below confidence threshold
   - Visual indicator (low/medium/high confidence)

---

## 🔮 Future Milestones

### Milestone 2: Trade Data (UN Comtrade)
- API integration with UN Comtrade
- Compute trade shares (US, China, Israel)
- Trade concentration (HHI)
- Signals: `TRADE_SHARE_US`, `TRADE_SHARE_CHINA`, etc.

### Milestone 3: Party Data (Manifesto Project + ParlGov)
- Manifesto Project API for party positions
- ParlGov for power balance
- Mode B real data integration
- Signals: `MANIFESTO_INTLISM`, `PARTY_MARKET`, etc.

### Milestone 4: Sanctions Lists
- OFAC SDN list ingestion
- EU consolidated sanctions
- Template calibration
- Country adoption modeling

### Milestone 5: Additional Sources
- GDELT for event data
- ACLED for conflict data
- SIPRI for arms trade
- COW for alliances/treaties

---

## 📝 Testing the Implementation

### Test Flow (Once Feature Builder is Complete):

1. **Run migration:**
   ```bash
   pnpm db:migrate
   ```

2. **Seed template versions:**
   ```bash
   pnpm seed:templates
   ```

3. **Ingest UNGA data:**
   ```bash
   pnpm ingest:unga --years 2020..2024
   ```

4. **Build features from signals:**
   ```bash
   pnpm rebuild:features --years 2020..2024
   ```

5. **Recompute scores:**
   ```bash
   pnpm db:recompute
   ```

6. **Check in UI:**
   - Countries should show confidence scores
   - Provenance should link to UN votes
   - Scores should be based on real UNGA agreement rates

---

## 🏗️ Architecture Decisions

### Why Signals → Features → Scores?

1. **Reproducibility**: Hash inputs at each stage
2. **Explainability**: Trace score → features → signals → raw data
3. **Flexibility**: Change mappings without re-ingesting
4. **Versioning**: Multiple mapping versions can coexist
5. **Confidence**: Track data quality throughout pipeline

### Why Synthetic Data for MVP?

Real UNGA data requires:
- Large file download (>100MB CSV)
- Complex parsing (Stata .dta format)
- Careful handling of missing data
- Rate limiting considerations

Synthetic data allows:
- Fast iteration on pipeline
- Predictable test cases
- No external dependencies
- Easy to generate diverse scenarios

**Production cutover:** Replace `generateSyntheticVoteData()` with real CSV/API loader.

---

## 📚 Key References

### UN Voting Data
- Erik Voeten's UNGA Dataset: https://doi.org/10.7910/DVN/LEJUQZ
- GitHub: https://github.com/evoeten/United-Nations-General-Assembly-Votes-and-Ideal-Points
- R package: https://github.com/dgrtwo/unvotes

### Trade Data
- UN Comtrade API: https://comtradedeveloper.un.org/
- Tradeflow UI: https://comtradeplus.un.org/TradeFlow

### Party Data
- Manifesto Project: https://manifestoproject.wzb.eu/
- ParlGov: https://parlgov.org/

### Sanctions
- OFAC SDN List: https://sanctionslist.ofac.treas.gov/
- EU Sanctions: https://data.europa.eu/data/datasets/consolidated-list-of-persons-groups-and-entities-subject-to-eu-financial-sanctions

---

## 🐛 Known Issues

1. **UNGA ingestion uses synthetic data** - Need to implement real CSV parser
2. **Feature builder not yet created** - Blocking Milestone 1 completion
3. **No confidence display in UI** - Frontend changes pending
4. **Template weights are initial estimates** - Need validation against real data

---

## 💡 Next Steps (Priority Order)

1. ✅ Run migration to add new models
2. ✅ Seed template versions
3. ⏳ Create feature builder service
4. ⏳ Update scoring to use feature snapshots
5. ⏳ Test end-to-end with synthetic UNGA data
6. ⏳ Add UI confidence indicators
7. ⏳ Implement real UNGA data loader
8. ⏳ Validate scores against known cases

---

## 🎯 Success Criteria (Milestone 1)

- [ ] UNGA data successfully ingested
- [ ] Signals converted to features with confidence
- [ ] Scores computed from feature snapshots
- [ ] UI shows data source indicators
- [ ] Provenance traceable to specific UN resolutions
- [ ] Confidence scores displayed and filterable
- [ ] All code deterministic and reproducible

**When complete:** Ready for Milestone 2 (Trade Data)
