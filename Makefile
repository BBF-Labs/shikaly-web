.DEFAULT_GOAL := help
COMPOSE := docker compose
COMPOSE_PROD := docker compose -f docker-compose.yml -f docker-compose.prod.yml
# Runs a command in the dev container (`make up` first).
IN_WEB := $(COMPOSE) exec web

.PHONY: help up down restart build rebuild ps logs shell install \
        lint lint-fix typecheck test test-architecture test-unit test-e2e check \
        api-types api-types-check api-coverage \
        build-prod up-prod logs-prod deploy

help: ## Show this help
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-18s\033[0m %s\n", $$1, $$2}'

# --- Local dev (Docker) -------------------------------------------------------

up: ## Start the dev server in the background — http://localhost:$WEB_PORT (default 3000)
	$(COMPOSE) up -d

down: ## Stop and remove containers
	$(COMPOSE) down

restart: down up ## Recreate the container (plain `docker compose restart` keeps the old one)

build: ## Rebuild the dev image (after package.json changes)
	$(COMPOSE) build web

rebuild: ## Rebuild the dev image and reinstall node_modules from scratch, then start it
	$(COMPOSE) down -v
	$(COMPOSE) up -d --build

ps: ## Show container status
	$(COMPOSE) ps

logs: ## Tail logs
	$(COMPOSE) logs -f

shell: ## Open a shell inside the app container
	$(IN_WEB) sh

install: ## Install npm dependencies inside the container
	$(IN_WEB) npm install

# --- Checks (in the dev container) --------------------------------------------

lint: ## Run ESLint (matches CI)
	$(IN_WEB) npm run lint

lint-fix: ## Run ESLint and fix what it can
	$(IN_WEB) npm run lint -- --fix

typecheck: ## Generate route types, then run the TypeScript compiler in check-only mode
	$(IN_WEB) npx next typegen
	$(IN_WEB) npx tsc --noEmit -p .

test: test-architecture test-unit ## Run the architecture and unit suites
test-architecture: ## Run the architecture (module-boundary) tests
	$(IN_WEB) npm run test:architecture

test-unit: ## Run the unit tests
	$(IN_WEB) npm run test:unit

test-e2e: ## Run the e2e tests — on the host, since they need Playwright's Chromium
	npx playwright install chromium
	npm run test:e2e

check: lint typecheck test ## Everything to run before pushing

# --- Backend API sync (on the host: reads the sibling shikaly-backend checkout) ---

api-types: ## Sync interface/ types with the backend's OpenAPI spec (API_JSON_PATH)
	npm run api:types

api-types-check: ## Fail if interface/ types are out of date with the spec
	npm run api:types -- --check

api-coverage: ## Check services/ calls against the backend's OpenAPI spec
	npm run api:coverage

# --- Self-hosted servers only — assumes the repo is already checked out ---
# --- at the commit to deploy (CI does `git reset --hard` first) ---

build-prod: ## Build the production image on the server (bakes in NEXT_PUBLIC_* from .env)
	$(COMPOSE_PROD) build web

up-prod: ## Start/restart the stack on the server (recreates the container to reload .env)
	$(COMPOSE_PROD) up -d --force-recreate

logs-prod: ## Tail app logs on the server
	$(COMPOSE_PROD) logs -f web

deploy: build-prod up-prod ## Build and bring up the server stack — run this after any .env change
