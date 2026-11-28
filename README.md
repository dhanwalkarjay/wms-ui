# Warehouse Management System

React + TypeScript UI and Django REST API implementation of the IIT Bombay warehouse task.

Demo usernames: `demo_admin`, `demo_auditor`, `demo_technician`. Hosted passwords are never stored in this repository.

## Repositories

- UI: this repository
- API: [wms-api](../wms-api)
- Documentation: [DESIGN.md](DESIGN.md) and [AI_USAGE.md](AI_USAGE.md)

## Supported runtimes

- Node.js 20 or newer
- Python 3.11+ (Python 3.12 recommended)

## UI setup

```powershell
cd wms-ui
npm install
$env:HOST="127.0.0.1"
$env:PORT="3100"
$env:VITE_API_BASE_URL="http://127.0.0.1:8001"
npm start
```

macOS/Linux:

```bash
cd wms-ui
npm install
HOST=127.0.0.1 PORT=3100 VITE_API_BASE_URL=http://127.0.0.1:8001 npm start
```

## API setup

See [the API README](../wms-api/README.md).

```powershell
cd ../wms-api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8001 --noreload
```

## Environment variables

UI: `HOST`, `PORT`, `API_BASE_URL`, `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL`, `UI_BASE_URL`, `BASE_URL`, `PLAYWRIGHT_JSON_OUTPUT_FILE`.

API: `DJANGO_SECRET_KEY`, `DEBUG`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `SQLITE_PATH`, `DATABASE_URL`, and `EVAL_ADMIN_USERNAME/PASSWORD`, `EVAL_AUDITOR_USERNAME/PASSWORD`, `EVAL_TECHNICIAN_USERNAME/PASSWORD`.

Never commit real passwords or hosted secrets.

## Playwright

```bash
npx playwright install chromium
EVAL_ADMIN_USERNAME=demo_admin EVAL_ADMIN_PASSWORD='<placeholder>' \
EVAL_AUDITOR_USERNAME=demo_auditor EVAL_AUDITOR_PASSWORD='<placeholder>' \
EVAL_TECHNICIAN_USERNAME=demo_technician EVAL_TECHNICIAN_PASSWORD='<placeholder>' \
UI_BASE_URL=http://127.0.0.1:3100 \
API_BASE_URL=http://127.0.0.1:8001 \
PLAYWRIGHT_JSON_OUTPUT_FILE=playwright-report/results.json npm test
```

Last local run: 4 passed, 0 failed, 0 skipped (2026-11-28), including phone/tablet/desktop viewport checks at 320, 360, 390, 768 and 1280 pixels. The full JSON report is written to `playwright-report/results.json`.

## Deployment limitations

Hosted deployment was not completed in this workspace. The documented target is an HTTPS UI plus a Django API with hosted Postgres. Free-tier cold starts may take 30–60 seconds. Known limitations: no real hardware, no token expiry, no login throttling, and polling rather than WebSockets.
