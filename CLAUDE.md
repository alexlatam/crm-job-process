# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal CRM for tracking job applications. Single-user, no authentication.
Stack: **FastAPI + SQLAlchemy 2.0 + Alembic + Postgres 16** (backend) · **Next.js 15 App Router + TypeScript + Tailwind** (frontend) · **Docker Compose** (infra).

---

## Commands

All commands run via Make. Docker must be running.

```bash
make setup           # First time: copy .env, build, migrate (run once)
make setup-seed      # Same + load demo data
make up              # Start services in background
make down            # Stop services
make ps              # Container status
make health          # curl GET /health
```

### Tests

```bash
make test                        # All tests (backend + frontend)
make test-backend                # pytest -v
make test-frontend               # vitest run
make test-k FILE=test_companies  # Single backend test file
```

Backend tests require the `db` service running (`make up`). The test suite uses a separate `crm_test` database; each test truncates all tables via the `clean_tables` autouse fixture in `backend/tests/conftest.py`.

### Database

```bash
make migrate                     # alembic upgrade head
make migrate-new MSG="add index" # autogenerate migration
make migrate-down                # revert last migration
make psql                        # psql into crm DB
make seed                        # load demo data
```

### Code quality

```bash
make lint-backend    # ruff check
make format-backend  # ruff format + ruff check --fix
make lint-frontend   # eslint
make typecheck-frontend  # tsc --noEmit
```

---

## TDD workflow (mandatory for every new feature)

1. **RED** — write the test first in `backend/tests/test_<entity>.py`; run `make test-backend` and confirm failure.
2. **GREEN** — implement model + schema + CRUD + route + Alembic migration; tests pass.
3. **REFACTOR** — extract shared helpers to `crud/base.py` or route deps.

Frontend: write a Vitest/RTL test in `frontend/__tests__/` before implementing each component or page.

---

## Backend architecture

```
backend/
  app/
    main.py          # FastAPI app, router registration, /health + /stats endpoints
    core/config.py   # Settings via pydantic-settings (DATABASE_URL, TEST_DATABASE_URL)
    db/
      base.py        # DeclarativeBase
      session.py     # engine + get_db dependency
    models/          # SQLAlchemy 2.0 Mapped/mapped_column style
    schemas/         # Pydantic v2 (Create / Update / Out per entity)
    crud/
      base.py        # CRUDBase[Model, Create, Update] — generic get/get_multi/create/update/remove
      <entity>.py    # Subclass CRUDBase; override create() for FK validation or IntegrityError handling
    api/routes/      # One router per entity, prefix=/entity
  alembic/versions/  # Hand-written migrations (numbered 0001–)
  tests/
    conftest.py      # TestClient + crm_test DB + autouse truncate fixture
    test_<entity>.py
```

### Data model (FK chain)

```
Company ──< Application ──< Interaction
                        ──< Offer        (unique per application)
                        ──< Decision     (unique per application)
                        ──< Reminder     (application_id nullable — standalone allowed)
                        ──< Note
```

`Application.company_id` uses `ondelete=RESTRICT`; child tables use `ondelete=CASCADE` (except Reminder: `SET NULL`).
`tech_stack` (Application) and `benefits` (Offer) are `JSONB` columns.

### CRUD pattern

Every entity follows the same three-layer pattern:

```python
# 1. schemas/<entity>.py — EntityCreate, EntityUpdate (all optional), EntityOut (from_attributes=True)
# 2. crud/<entity>.py   — subclass CRUDBase; override create() to validate FK existence
# 3. api/routes/<entity>.py — router with prefix; catch ValueError→404, IntegrityError→409
```

FK existence is checked in `crud/<entity>.create()` by calling the parent entity's CRUD `get()` and raising `ValueError` if not found. The route catches it and returns 404.

### Adding a new entity checklist

1. `app/models/<entity>.py` — `Mapped`/`mapped_column`, FK with appropriate `ondelete`, timestamps.
2. `app/schemas/<entity>.py` — `Create`, `Update`, `Out` with `ConfigDict(from_attributes=True)`.
3. `app/crud/<entity>.py` — `CRUDEntity(CRUDBase[...])` singleton at module bottom.
4. `app/api/routes/<entity>.py` — router with all CRUD endpoints.
5. Register router in `app/main.py`.
6. Add import to `app/models/__init__.py` (Alembic autogenerate needs this).
7. `alembic/versions/<NNNN>_create_<entity>.py` — manual migration following the numbered sequence.

---

## Frontend architecture

```
frontend/src/
  types/index.ts      # TS interfaces mirroring all backend Out schemas
  lib/
    api.ts            # Typed API client; grouped as companiesApi, applicationsApi, etc.
                      # BASE = NEXT_PUBLIC_API_URL (default http://localhost:8000)
    utils.ts          # cn() from clsx + tailwind-merge
  components/
    Nav.tsx           # Sticky nav, active state via usePathname
    StatusBadge.tsx   # Badge per ApplicationStatus; exports ALL_STATUSES array
    ApplicationTable.tsx
    ApplicationKanban.tsx
  app/                # Next.js App Router; all pages are "use client"
    page.tsx          # Dashboard: stats cards, pipeline funnel, recent apps, reminders
    applications/
      page.tsx        # List (table ↔ kanban toggle) + status filter
      new/page.tsx    # Create form
      [id]/page.tsx   # Detail with tabs: info / interactions / offer / decision / notes
    companies/page.tsx
    reminders/page.tsx
__tests__/            # Vitest + RTL; mock @/lib/api with vi.mock
```

All pages are `"use client"` and fetch data on mount via the typed `api.ts` functions. No server components or server actions are used.

### Adding a new page/component (TDD)

1. Write `__tests__/<Component>.test.tsx` first — `vi.mock("@/lib/api", ...)` to stub API calls.
2. Implement the component/page.
3. Run `make test-frontend` to confirm green.

---

## Environment

`.env.example` has all required variables. Copy to `.env` before first run.
Key vars: `DATABASE_URL`, `TEST_DATABASE_URL`, `POSTGRES_USER/PASSWORD/DB`.
Frontend reads `NEXT_PUBLIC_API_URL` (set in `docker-compose.yml`; defaults to `http://localhost:8000`).
