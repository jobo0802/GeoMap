# Architecture Documentation

## System Overview

The Geopolitical Alignment Map is a three-tier application designed for scalability and maintainability:

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (Web)                      │
│  React + TypeScript + TanStack Query + Tailwind CSS    │
│              Port 5173 (Development)                    │
└─────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/REST
                           ▼
┌─────────────────────────────────────────────────────────┐
│                   Backend API (Node.js)                 │
│         Fastify + Prisma + TypeScript + Zod            │
│              Port 3001 (Development)                    │
└─────────────────────────────────────────────────────────┘
                           │
                   ┌───────┴───────┐
                   │               │
                   ▼               ▼
         ┌─────────────────┐  ┌─────────────────┐
         │ Scoring Engine  │  │   PostgreSQL    │
         │  (Pure TS lib)  │  │   Port 5432     │
         └─────────────────┘  └─────────────────┘
```

## Package Structure

### Monorepo Organization

```
geomap/
├── apps/              # Applications
│   ├── api/          # Backend API server
│   └── web/          # Frontend web app
└── packages/         # Shared libraries
    ├── scoring/      # Scoring algorithm (pure TS)
    └── shared/       # Shared types & schemas
```

**Why Monorepo?**
- Shared code between frontend/backend
- Single lockfile for dependency management
- Atomic commits across packages
- Simplified development workflow

### Package Dependencies

```
apps/web → packages/shared
apps/api → packages/shared, packages/scoring
packages/scoring → (no dependencies)
packages/shared → zod
```

## Data Model

### Core Entities

```mermaid
erDiagram
    Country ||--o{ Party : has
    Country ||--o{ ActionSignal : has
    Country ||--o{ CountryScoreSnapshot : has
    Country ||--o{ PowerBalanceSnapshot : has

    Party ||--o{ PartySignal : has
    Party ||--o{ PartyScoreSnapshot : has

    Feature ||--o{ ActionSignal : categorizes
    Feature ||--o{ PartySignal : categorizes
    Feature ||--o{ TemplateWeight : weighted_in

    PolicyTemplate ||--o{ TemplateWeight : has
```

### Entity Relationships

**Country → Party** (1:N)
- A country has multiple political parties
- Parties belong to one country

**Country → ActionSignal** (1:N)
- Observable actions (UN votes, treaties, etc.)
- Used to compute Mode A scores

**Party → PartySignal** (1:N)
- Policy positions and voting records
- Used to compute Mode B scores

**Feature → TemplateWeight** (N:M via TemplateWeight)
- Features are policy dimensions (democracy, trade, etc.)
- Templates weight features differently

**PowerBalanceSnapshot**
- References two parties: dominant and weaker
- Tracks political power distribution over time

### Snapshot Pattern

Scores are **computed and stored** rather than calculated on-demand:

**Benefits:**
- Historical tracking (can see scores over time)
- Performance (no recomputation on every request)
- Audit trail (know when scores were computed)
- Consistency (same data for all users)

**Trade-off:**
- Requires recomputation when signals change
- Storage overhead (minimal for this scale)

## Scoring Algorithm

### Mathematical Foundation

**Vector Representation:**
- Each template `T` is a vector in feature space
- Each observation `O` (country/party) is a vector built from signals

**Cosine Similarity:**
```
sim(O, T) = (O · T) / (||O|| × ||T||)
```

Normalized to [0, 1] range:
```
normalized_sim = (sim + 1) / 2
```

**Independent Score:**
```
independent = 1 - max(sim_US, sim_China, sim_Israel)
```

**Percentage Distribution:**
```
raw = [sim_US, sim_China, sim_Israel, independent]
percentages = (raw / sum(raw)) × 100
```

### Implementation Details

**Signal Aggregation:**
```typescript
// Multiple signals for same feature are summed and clamped
for each signal in signals:
  value = signal.magnitude × signal.direction
  obs[feature] += value

obs[feature] = clamp(obs[feature], -1, 1)
```

**Why Cosine Similarity?**
- Scale-invariant (works with different signal counts)
- Direction-focused (captures alignment)
- Well-understood in ML/NLP
- Interpretable results

**Why Independent = 1 - max(similarities)?**
- High when country doesn't match any template
- Decreases as any template match increases
- Ensures all scores are represented

## API Design

### REST Principles

**Resource-Based URLs:**
- `/countries` - Collection
- `/countries/:iso3` - Individual resource
- `/templates` - Collection

**HTTP Methods:**
- `GET` - Read operations (all public endpoints)
- `POST` - Admin operations (seed, recompute)

**Response Format:**
```typescript
// Success
{ data: T, meta?: {} }

// Error
{ error: string, details?: {} }
```

### Endpoint Design

**GET /countries**
- Returns list with latest Mode A scores
- Optimized for map rendering (minimal data)
- Includes: iso3, name, region, modeAScores

**GET /countries/:iso3**
- Full country details
- Mode A with explanations
- Mode B with all parties
- Power balance
- Gap analysis

**POST /admin/seed**
- Idempotent operation
- Returns counts of created entities

**POST /admin/recompute**
- Triggers score computation
- Returns counts of updated snapshots

### Performance Considerations

**N+1 Query Prevention:**
```typescript
// Include related data in single query
include: {
  countryScores: { orderBy: { date: 'desc' }, take: 1 },
  parties: { include: { partyScores: {...} } }
}
```

**Pagination (Future):**
```typescript
// For large datasets
?limit=20&offset=0
```

**Caching (Future):**
```typescript
// Cache-Control headers
Cache-Control: public, max-age=3600
```

## Frontend Architecture

### Component Hierarchy

```
App
├── Header
├── MapView
│   ├── Legend
│   └── ComposableMap
│       └── Geography (per country)
└── CountryDrawer
    ├── AlignmentBars
    ├── PowerBalanceBar
    └── Gap Analysis
```

### State Management

**Server State (TanStack Query):**
- Country list
- Country details
- Automatic caching
- Background refetching

**UI State (React useState):**
- Selected country
- Active tab (Mode A/B)
- Drawer open/close

**Why TanStack Query?**
- Automatic request deduplication
- Built-in caching
- Loading/error states
- Optimistic updates (future)

### Data Flow

```
User clicks country
    ↓
Update selectedCountryIso3 state
    ↓
useCountryDetails hook triggers
    ↓
TanStack Query fetches data
    ↓
CountryDrawer renders with data
```

## Security Considerations

### Current State (Prototype)

- No authentication
- No authorization
- Admin endpoints exposed
- CORS allows all origins in dev

### Production Requirements

**Authentication:**
```typescript
// JWT-based auth
Authorization: Bearer <token>
```

**Authorization:**
```typescript
// Role-based access control
admin routes → require admin role
public routes → allow all
```

**Input Validation:**
```typescript
// Already implemented with Zod
const validated = schema.parse(input);
```

**Rate Limiting:**
```typescript
// Prevent abuse
max: 100 requests per minute
```

**SQL Injection:**
- Protected by Prisma (parameterized queries)

**XSS:**
- React escapes by default
- Don't use dangerouslySetInnerHTML

## Scaling Considerations

### Horizontal Scaling

**API Servers:**
- Stateless design
- Can run multiple instances
- Load balancer distributes requests

**Database:**
- Read replicas for query distribution
- Connection pooling

### Caching Strategy

**Application-Level:**
```typescript
// In-memory cache for templates/features
// TTL: 1 hour (rarely change)
```

**CDN:**
```
Static assets → CloudFront/Cloudflare
Map tiles → CDN
```

**Database:**
```sql
-- Materialized views for common queries
CREATE MATERIALIZED VIEW latest_country_scores AS ...
```

### Performance Targets

**API Response Times:**
- `/countries` < 100ms
- `/countries/:iso3` < 200ms

**Frontend:**
- First Contentful Paint < 1.5s
- Time to Interactive < 3s

### Monitoring

**Metrics to Track:**
- Request latency (p50, p95, p99)
- Error rates
- Database query performance
- Cache hit rates

**Tools:**
- Prometheus + Grafana
- Sentry (error tracking)
- DataDog or New Relic

## Deployment Architecture

### Recommended Setup

```
┌──────────────────────┐
│   CloudFront CDN     │ (Static assets)
└──────────────────────┘
           │
           ▼
┌──────────────────────┐
│   S3 Bucket          │ (Web app build)
└──────────────────────┘

┌──────────────────────┐
│   Application Load   │
│      Balancer        │
└──────────────────────┘
           │
     ┌─────┴─────┐
     ▼           ▼
┌─────────┐ ┌─────────┐
│ API (1) │ │ API (2) │  (ECS/Fargate)
└─────────┘ └─────────┘
           │
           ▼
┌──────────────────────┐
│   RDS PostgreSQL     │
│   (Multi-AZ)         │
└──────────────────────┘
```

### Environment Variables

**Production:**
```bash
NODE_ENV=production
DATABASE_URL=postgresql://...
PORT=3001
HOST=0.0.0.0
LOG_LEVEL=warn
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
1. Run tests
2. Build packages
3. Build Docker image
4. Push to ECR
5. Update ECS service
```

## Extension Points

### Adding New Analysis Modes

```typescript
// Mode C: Economic Alignment
interface EconomicSignal {
  countryId: string;
  metric: 'gdp_growth' | 'inflation' | 'trade_balance';
  value: number;
}

// Compute alignment based on economic indicators
```

### Custom Templates

```typescript
// Allow users to create custom templates
interface UserTemplate {
  userId: string;
  name: string;
  weights: TemplateWeight[];
}
```

### Real-Time Updates

```typescript
// WebSocket for live score updates
io.on('connection', (socket) => {
  socket.on('subscribe', (countryId) => {
    // Send updates when scores change
  });
});
```

### ML-Based Prediction

```typescript
// Predict future alignment based on trends
interface AlignmentPrediction {
  countryId: string;
  predictedAlignment: TopAlignment;
  confidence: number;
  horizon: '3months' | '6months' | '1year';
}
```

## Testing Strategy

### Unit Tests
- Scoring engine (vector operations)
- API services (business logic)
- React components (UI logic)

### Integration Tests
```typescript
// Test API endpoints end-to-end
test('GET /countries returns correct data', async () => {
  const response = await fetch('/countries');
  expect(response.status).toBe(200);
});
```

### E2E Tests (Future)
```typescript
// Playwright or Cypress
test('User can view country details', async ({ page }) => {
  await page.goto('/');
  await page.click('[data-country="GBR"]');
  await expect(page.locator('[data-drawer]')).toBeVisible();
});
```

## Performance Optimizations

### Database Indexes
```sql
-- Already included in Prisma schema
CREATE INDEX idx_country_iso3 ON countries(iso3);
CREATE INDEX idx_action_signals_country ON action_signals(country_id, date);
```

### Query Optimization
```typescript
// Select only needed fields
select: { id: true, name: true, iso3: true }

// Limit related records
take: 1  // Latest score only
```

### Frontend Optimizations
```typescript
// Code splitting
const CountryDrawer = lazy(() => import('./CountryDrawer'));

// Image optimization
<img loading="lazy" />

// Virtual scrolling for long lists (future)
```

## Conclusion

This architecture provides:
- **Separation of Concerns** - Clear boundaries between layers
- **Scalability** - Horizontal scaling of stateless components
- **Maintainability** - TypeScript everywhere, shared types
- **Extensibility** - Well-defined extension points
- **Performance** - Optimized queries, caching strategy
- **Reliability** - Deterministic scoring, snapshot pattern
