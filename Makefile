.PHONY: help install dev build clean db-start db-stop db-setup seed test

help:
	@echo "GeoMap - Geopolitical Alignment Map"
	@echo ""
	@echo "Available commands:"
	@echo "  make install    - Install all dependencies"
	@echo "  make db-start   - Start PostgreSQL database"
	@echo "  make db-setup   - Run migrations and seed database"
	@echo "  make dev        - Start development servers"
	@echo "  make build      - Build all packages"
	@echo "  make test       - Run tests"
	@echo "  make clean      - Clean build outputs"
	@echo "  make db-stop    - Stop database"

install:
	pnpm install

db-start:
	docker run -d --name geomap-postgres -e POSTGRES_USER=geomap -e POSTGRES_PASSWORD=geomap_dev_password -e POSTGRES_DB=geomap -p 5432:5432 postgres:16-alpine || docker start geomap-postgres
	@echo "Waiting for database to be ready..."
	@sleep 5

db-setup: db-start
	cd apps/api && pnpm prisma generate
	cd apps/api && pnpm prisma migrate dev --name init
	pnpm db:seed
	pnpm db:recompute
	@echo "✅ Database setup complete!"

dev:
	pnpm dev

build:
	pnpm build

test:
	pnpm test

clean:
	pnpm clean

db-stop:
	docker stop geomap-postgres

db-remove:
	docker stop geomap-postgres && docker rm geomap-postgres

# Full setup from scratch
setup: install db-setup
	@echo "✅ Full setup complete! Run 'make dev' to start."
