# AI Usage

## Tools used

- **GitHub Copilot (agent mode in VS Code):** generated most of the code for the API and the UI, the tests, and the first drafts of the documents.
- **Claude (chat):** used to read the assignment, write the implementation plan (`plan.md`) that I gave Copilot, review Copilot's output, write the manual test checklist, and guide the GitHub, Render, Neon and Vercel deployment. It also helped me debug deployment errors.

I did not use AI outside these two tools.

## Workflow

1. Wrote a phased plan with Claude, covering the data model, API contract, validation rules, permission matrix, test strategy and the assignment's setup conventions.
2. Gave the plan to Copilot to implement in phases (API first, then UI, then Playwright).
3. Reviewed the implementation and verified it with builds, API checks and tests described below.
4. Deployed, tested on the live site, and updated the docs to match what was actually built.

## How I checked the output

- Ran Django migrations, system checks and the Django tests, plus API health and login probes.
- Built the UI for production and ran the Playwright suite against the running UI and API.
- The recorded Playwright run passed 4 tests: invalid-login feedback and technician access, technician load/unload and clean dialog reopening, auditor UI/API restrictions, and map layout at 320, 360, 390, 768 and 1280 pixel widths.
- Django's test suite passed 5 tests. The API was also checked for auditor 403 responses on user administration and load, technician 403 responses on dashboard and user administration, 401 without a token, and a public 200 health response. Admin load/unload was checked against the API.
- Manual browser checks confirmed technician login, map, load and unload; and admin access to the dashboard and user list. These checks do not constitute manual verification of every edge case.
- Ran `seed_demo` twice with the same demo usernames and passwords; it completed both times.

## Concrete problems found and fixed

- **Login failed in Playwright** because the API's CORS allowed origins did not include the UI's port (3100). Found by tracing the browser's network requests, then fixed by setting `CORS_ALLOWED_ORIGINS`.
- **Duplicate scaffolded React code** from the project template remained in the app files, and was removed.
- **A MUI `LinearProgress` variant was misspelled**, which broke the build. Corrected.
- **A Playwright assertion matched duplicate navigation text** (strict-mode violation); it was changed to target the page heading.
- **Render deploy failed** because `CORS_ALLOWED_ORIGINS` had a trailing slash (`corsheaders.E014`); I removed it.
- **Documentation did not match the hosted setup:** updated the repository links, hosted URLs and deployment notes to reflect the deployment.

## Remaining uncertainty

- The hosted API runs on a free tier: it sleeps when idle, and provider terms or availability may change.
- Token authentication has no expiry, and there is no login throttling (documented in `DESIGN.md`).
- The occupancy history for the six days before today is synthetic sample data.
- The Playwright suite does not currently automate admin create/reset/deactivate flows, a two-session polling timing check, duplicate-identifier conflicts, or occupied-destination conflicts. The month-boundary history limitation is described in `DESIGN.md`.

I am responsible for everything in this submission, including generated code, and can walk through it.