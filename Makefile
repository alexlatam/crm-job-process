.DEFAULT_GOAL := help
COMPOSE := docker compose
BACKEND  := $(COMPOSE) exec backend
FRONTEND := $(COMPOSE) exec frontend
DB       := $(COMPOSE) exec db

.PHONY: help
help: ## Muestra este mensaje
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-22s\033[0m %s\n", $$1, $$2}' \
		| sort

# ─── Setup ────────────────────────────────────────────────────────────────────

.PHONY: setup
setup: ## Primera vez: copia .env, construye imágenes, aplica migraciones
	@[ -f .env ] || cp .env.example .env
	$(COMPOSE) up --build -d
	@echo "Waiting for db to be ready..."
	@sleep 3
	$(BACKEND) alembic upgrade head
	@echo "✓ Setup completo. Abre http://localhost:3000"

.PHONY: setup-seed
setup-seed: setup ## Setup + datos de demostración
	$(BACKEND) python scripts/seed.py

# ─── Ciclo de vida ────────────────────────────────────────────────────────────

.PHONY: up
up: ## Levanta todos los servicios en segundo plano
	$(COMPOSE) up -d

.PHONY: up-build
up-build: ## Reconstruye imágenes y levanta servicios
	$(COMPOSE) up --build -d

.PHONY: down
down: ## Para todos los servicios
	$(COMPOSE) down

.PHONY: restart
restart: ## Reinicia todos los servicios
	$(COMPOSE) restart

.PHONY: restart-backend
restart-backend: ## Reinicia solo el backend
	$(COMPOSE) restart backend

.PHONY: restart-frontend
restart-frontend: ## Reinicia solo el frontend
	$(COMPOSE) restart frontend

.PHONY: stop
stop: ## Para los servicios sin eliminarlos
	$(COMPOSE) stop

# ─── Logs ─────────────────────────────────────────────────────────────────────

.PHONY: logs
logs: ## Logs de todos los servicios (follow)
	$(COMPOSE) logs -f

.PHONY: logs-backend
logs-backend: ## Logs del backend (follow)
	$(COMPOSE) logs -f backend

.PHONY: logs-frontend
logs-frontend: ## Logs del frontend (follow)
	$(COMPOSE) logs -f frontend

.PHONY: logs-db
logs-db: ## Logs de la base de datos (follow)
	$(COMPOSE) logs -f db

# ─── Tests ────────────────────────────────────────────────────────────────────

.PHONY: test
test: test-backend test-frontend ## Corre todos los tests

.PHONY: test-backend
test-backend: ## Tests backend (pytest)
	$(BACKEND) pytest -v

.PHONY: test-backend-fast
test-backend-fast: ## Tests backend sin verbose
	$(BACKEND) pytest -q

.PHONY: test-backend-watch
test-backend-watch: ## Tests backend en modo watch (ptw)
	$(BACKEND) ptw -- -q

.PHONY: test-frontend
test-frontend: ## Tests frontend (vitest)
	$(FRONTEND) npm test

.PHONY: test-frontend-watch
test-frontend-watch: ## Tests frontend en modo watch
	$(FRONTEND) npm run test:watch

.PHONY: test-k FILE=
test-k: ## Corre tests que coincidan con patrón: make test-k FILE=test_companies
	$(BACKEND) pytest -v -k "$(FILE)"

# ─── Base de datos ────────────────────────────────────────────────────────────

.PHONY: migrate
migrate: ## Aplica todas las migraciones pendientes
	$(BACKEND) alembic upgrade head

.PHONY: migrate-down
migrate-down: ## Revierte la última migración
	$(BACKEND) alembic downgrade -1

.PHONY: migrate-new
migrate-new: ## Genera nueva migración autom.: make migrate-new MSG="add index"
	$(BACKEND) alembic revision --autogenerate -m "$(MSG)"

.PHONY: migrate-history
migrate-history: ## Muestra historial de migraciones
	$(BACKEND) alembic history --verbose

.PHONY: migrate-current
migrate-current: ## Muestra la migración actual
	$(BACKEND) alembic current

.PHONY: db-reset
db-reset: ## ⚠ Elimina y recrea la BD (DESTRUYE datos)
	@echo "⚠  Esto eliminará TODOS los datos. Ctrl+C para cancelar."
	@sleep 3
	$(COMPOSE) down -v
	$(COMPOSE) up -d db
	@sleep 3
	$(BACKEND) alembic upgrade head

.PHONY: seed
seed: ## Carga datos de demostración
	$(BACKEND) python scripts/seed.py

.PHONY: psql
psql: ## Abre consola psql en la BD
	$(DB) psql -U postgres -d crm

# ─── Shells ───────────────────────────────────────────────────────────────────

.PHONY: shell-backend
shell-backend: ## Shell en el contenedor backend
	$(BACKEND) bash

.PHONY: shell-frontend
shell-frontend: ## Shell en el contenedor frontend
	$(FRONTEND) sh

# ─── Calidad de código ────────────────────────────────────────────────────────

.PHONY: lint
lint: lint-backend lint-frontend ## Lint en backend y frontend

.PHONY: lint-backend
lint-backend: ## Ruff lint en backend
	$(BACKEND) ruff check app tests

.PHONY: lint-frontend
lint-frontend: ## ESLint en frontend
	$(FRONTEND) npm run lint

.PHONY: format
format: format-backend ## Formatea código

.PHONY: format-backend
format-backend: ## Ruff format + isort en backend
	$(BACKEND) ruff format app tests
	$(BACKEND) ruff check --fix app tests

.PHONY: typecheck-frontend
typecheck-frontend: ## TypeScript typecheck en frontend
	$(FRONTEND) npx tsc --noEmit

# ─── Limpieza ─────────────────────────────────────────────────────────────────

.PHONY: clean
clean: ## Para y elimina contenedores, redes (conserva volumen de BD)
	$(COMPOSE) down

.PHONY: clean-all
clean-all: ## ⚠ Elimina contenedores, redes Y volumen de BD
	$(COMPOSE) down -v --remove-orphans

.PHONY: prune
prune: ## Elimina imágenes Docker sin usar del proyecto
	docker image prune -f

# ─── Estado ───────────────────────────────────────────────────────────────────

.PHONY: ps
ps: ## Muestra estado de los contenedores
	$(COMPOSE) ps

.PHONY: health
health: ## Comprueba el endpoint /health del backend
	@curl -s http://localhost:8000/health | python3 -m json.tool
