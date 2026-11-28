# Warehouse Management System

A warehouse management application for a 5×5 pallet grid, built for the IIT Bombay full-stack assessment. React + TypeScript (Vite, MUI) frontend and a Django REST Framework API.

Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician`. Hosted passwords are not stored in this repository.

## Links

| | URL |
|---|---|
| UI repository | https://github.com/dhanwalkarjay/wms-ui |
| API repository | https://github.com/dhanwalkarjay/wms-api |
| Hosted UI | https://wms-ui-delta.vercel.app |
| Hosted API | https://wms-api-6ljs.onrender.com |
| Browser login | https://wms-ui-delta.vercel.app/login |
| API setup README | https://github.com/dhanwalkarjay/wms-api#readme |

Documentation: [DESIGN.md](DESIGN.md) and [AI_USAGE.md](AI_USAGE.md).

## What it does

- **Warehouse map:** 5×5 grid, columns A–E, rows 1–5. A1 is the transfer point; the other 24 locations are storage. Free locations are green and labelled "Free", occupied are red and labelled "Occupied". Selecting a location shows its state; an occupied location shows the pallet number, item name and quantity. The map refreshes by polling every 3 seconds.
- **Load / Unload** (technician, admin): the API validates and performs these operations atomically. On success, the dialog closes and the map refreshes; API errors are displayed in the UI.
- **Shuttle status** (all roles): read-only identifier, status and battery from the database.
- **Auditor dashboard** (auditor, admin): current occupied/free counts, a 7-day occupancy chart, a pallet inventory and recent events.
- **User administration** (admin): create users, set or reset passwords, change roles, remove access.
- Role restrictions are enforced by the API (403 responses) as well as in the UI.

## Supported runtimes

- Node.js 20 or newer
- Python 3.11.9 tested locally; Python 3.12 is the deployment target

## Local setup

### 1. API (from the API repository)

PowerShell:

```powershell
git clone https://github.com/dhanwalkarjay/wms-api.git
cd wms-api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

$env:EVAL_ADMIN_USERNAME="demo_admin";           $env:EVAL_ADMIN_PASSWORD="<choose-a-password>"
$env:EVAL_AUDITOR_USERNAME="demo_auditor";       $env:EVAL_AUDITOR_PASSWORD="<choose-a-password>"
$env:EVAL_TECHNICIAN_USERNAME="demo_technician"; $env:EVAL_TECHNICIAN_PASSWORD="<choose-a-password>"
$env:CORS_ALLOWED_ORIGINS="http://127.0.0.1:3100"

python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8001 --noreload
```

macOS/Linux:

```bash
git clone https://github.com/dhanwalkarjay/wms-api.git
cd wms-api
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

export EVAL_ADMIN_USERNAME=demo_admin           EVAL_ADMIN_PASSWORD='<choose-a-password>'
export EVAL_AUDITOR_USERNAME=demo_auditor       EVAL_AUDITOR_PASSWORD='<choose-a-password>'
export EVAL_TECHNICIAN_USERNAME=demo_technician EVAL_TECHNICIAN_PASSWORD='<choose-a-password>'
export CORS_ALLOWED_ORIGINS=http://127.0.0.1:3100

python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8001 --noreload
```

`seed_demo` is safe to rerun when the same demo usernames are configured: it updates those demo accounts, ensures locations and the shuttle exist, and creates sample pallets only when there are no pallets or stock events. It also updates today's occupancy snapshot. Locally the database is SQLite (path from `SQLITE_PATH`, default `db.sqlite3`).

### 2. UI (this repository)

PowerShell:

```powershell
npm install
$env:HOST="127.0.0.1"
$env:PORT="3100"
$env:VITE_API_BASE_URL="http://127.0.0.1:8001"
npm start
```

macOS/Linux:

```bash
npm install
HOST=127.0.0.1 PORT=3100 VITE_API_BASE_URL=http://127.0.0.1:8001 npm start
```

Then open http://127.0.0.1:3100 and sign in with the demo usernames and the passwords you chose above.

## Environment variables

| Variable | Used by | Purpose |
|---|---|---|
| `HOST`, `PORT` | UI dev server | Bind address and port for `npm start` |
| `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL`, `API_BASE_URL` | UI build/dev | API base URL (first one set is used; default `http://127.0.0.1:8000`) |
| `UI_BASE_URL`, `BASE_URL` | Playwright | UI address under test |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | Playwright | JSON report path (default `playwright-report/results.json`) |
| `DJANGO_SECRET_KEY`, `DEBUG` | API | Django secret and debug flag |
| `DJANGO_ALLOWED_HOSTS` | API | Comma-separated allowed hosts |
| `CORS_ALLOWED_ORIGINS` | API | Comma-separated UI origins (no trailing slash) |
| `SQLITE_PATH` | API | SQLite file path for local runs |
| `DATABASE_URL` | API | Postgres connection string for hosted runs (overrides SQLite) |
| `EVAL_ADMIN_USERNAME` / `_PASSWORD`, `EVAL_AUDITOR_USERNAME` / `_PASSWORD`, `EVAL_TECHNICIAN_USERNAME` / `_PASSWORD` | API seed, Playwright | Demo account credentials |

Never commit real passwords or secrets. Use `.env.example` as a template.

## Tests (Playwright, Chromium)

With the API and UI both running and the six `EVAL_*` variables set:

```powershell
npx playwright install chromium
$env:UI_BASE_URL="http://127.0.0.1:3100"
$env:API_BASE_URL="http://127.0.0.1:8001"
$env:PLAYWRIGHT_JSON_OUTPUT_FILE="playwright-report/results.json"
npm test
```

```bash
npx playwright install chromium
UI_BASE_URL=http://127.0.0.1:3100 API_BASE_URL=http://127.0.0.1:8001 \
PLAYWRIGHT_JSON_OUTPUT_FILE=playwright-report/results.json npm test
```

The tests read credentials from the `EVAL_*` variables. The suite does not start its own servers.

**Last local run (2026-11-28):** 4 passed, 0 failed, 0 skipped. The full JSON report is written to `playwright-report/results.json`.

API tests: `python manage.py test` (in the API repository).

## Hosted deployment

- UI: Vercel (static build, `VITE_API_BASE_URL` points at the hosted API).
- API: Render free web service running gunicorn, with a Neon Postgres database via `DATABASE_URL`. Warehouse and account data persist in Postgres, not on the server filesystem.
- **Cold starts:** the free API service may sleep after inactivity, so the first request can be delayed. Wait and retry if the first login is slow.
- Local runs use SQLite; hosted runs use Postgres. Application behaviour is the same. Row-level locking (`select_for_update`) only applies on Postgres; on SQLite the database's unique constraints are what prevent two pallets in one location.

## Known limitations

- No real shuttle hardware; operations complete immediately.
- Tokens do not expire and there is no login throttling.
- Cross-session updates use polling (3 seconds) rather than WebSockets.
- Occupancy history for the six days before today is deterministic sample data; only today's point is computed from live stock (see [DESIGN.md](DESIGN.md)).
- Free-tier hosting: cold starts and possible provider-side sleep or expiry.