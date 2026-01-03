# Quick Start Guide

Get the Geopolitical Alignment Map running in 5 minutes.

## Prerequisites Check

```bash
# Check Node.js version (need 20+)
node --version

# Check pnpm (need 8+)
pnpm --version

# Check Docker
docker --version
```

If missing any:
- Node.js: https://nodejs.org/
- pnpm: `npm install -g pnpm`
- Docker: https://docs.docker.com/get-docker/

## Setup (Copy & Paste These Commands)

```bash
# 1. Navigate to project
cd /Users/jonathanborge/Downloads/GeoMap

# 2. Install dependencies
pnpm install

# 3. Start database
pnpm db:start

# 4. Wait 10 seconds for database to initialize
sleep 10

# 5. Setup environment files
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

# 6. Run database migrations
pnpm db:migrate
# When prompted for migration name, type: init

# 7. Seed database with initial data
pnpm db:seed

# 8. Compute alignment scores
pnpm db:recompute

# 9. Start development servers
pnpm dev
```

## What You Should See

After running `pnpm dev`, you should see:

```
> @geomap/api:dev: Server listening at http://0.0.0.0:3001
> @geomap/web:dev: VITE v5.0.x ready in xxx ms
> @geomap/web:dev: ➜ Local: http://localhost:5173/
```

## Open the Application

Open your browser to: **http://localhost:5173**

You should see:
1. A world map with countries colored by alignment
2. A legend showing color meanings
3. Clickable countries (try clicking United Kingdom, Pakistan, or Turkey)

## Verify Everything Works

```bash
# In a new terminal, test the API:
curl http://localhost:3001/health

# Should return:
# {"status":"ok","database":"connected"}

# List countries:
curl http://localhost:3001/countries | jq '.[0]'

# Should show first country with alignment scores
```

## Using the Application

1. **View the Map**: Countries are colored by their Mode A alignment
   - Blue = US-aligned
   - Red = China-aligned
   - Gray = Independent

2. **Click a Country**: Opens detail drawer on the right

3. **Switch Tabs**:
   - "Actions (Mode A)" = Observable actions alignment
   - "Parties (Mode B)" = Political party positions

4. **Look for Gaps**: Some countries show alignment differences between actions and party positions

## Example Countries to Explore

- **United Kingdom** (GBR) - Strong US alignment
- **Pakistan** (PAK) - China-aligned with interesting party dynamics
- **Turkey** (TUR) - Independent alignment, showing gap between action and intent
- **India** (IND) - Independent with democratic leanings

## Stopping the Application

```bash
# Stop development servers (Ctrl+C in the terminal running pnpm dev)

# Stop database
pnpm db:stop
```

## Common Issues

### Port Already in Use

```bash
# Find what's using port 3001 or 5173
lsof -i :3001
lsof -i :5173

# Kill the process or change ports in .env files
```

### Database Connection Failed

```bash
# Restart Docker
pnpm db:stop
pnpm db:start
sleep 10
pnpm db:migrate
```

### Missing Dependencies

```bash
# Clean install
rm -rf node_modules
pnpm install
```

## Next Steps

- Read [README.md](./README.md) for full documentation
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) to understand the system
- Explore the code in `apps/web/src` and `apps/api/src`
- Run tests: `cd packages/scoring && pnpm build && pnpm test`

## Using Make (Optional)

If you have `make` installed:

```bash
# Full setup from scratch
make setup

# Start development
make dev

# Stop database
make db-stop
```

## Getting Help

- Check the main [README.md](./README.md)
- Look at seed data in `apps/api/src/scripts/seed.ts`
- Examine API routes in `apps/api/src/routes/`
- Review React components in `apps/web/src/components/`

Happy mapping!
