# Warehouse Management System: Design

## 1. Interpretation of the brief

- The floor is a 5×5 grid (columns A–E, rows 1–5). **A1 is the transfer point**: it never stores a pallet, is never a valid load destination, and cannot be unloaded. The other 24 locations are storage locations holding at most one pallet each.
- Shuttle operations complete immediately. **Load** represents palletizing at A1 plus the shuttle transfer, as one atomic operation. **Unload** returns the pallet to A1 and removes it from stock in one step, so A1 is never left occupied and no tray-clear operation exists.
- Unloaded pallets are **kept as records** (`unloaded_at` is set) rather than deleted, so history and audit trails stay accurate. They do not appear on the map.
- Three roles: admin, auditor, technician. All roles can view the map, the pallet summary fields exposed by the UI (number, item and quantity), and shuttle status.

## 2. Architecture

- **Frontend:** React + TypeScript (Vite), MUI components, TanStack Query for data fetching and polling, Recharts for the chart. All calls go through a single fetch client that attaches the token and logs the user out on any 401.
- **API:** Django + Django REST Framework. Load and unload business rules live in `warehouse/services.py`; reporting, authentication and user-administration behavior is implemented in views.
- **Auth:** DRF token authentication. Logout deletes the token; password reset and deactivation also invalidate the user's tokens. Inactive users cannot authenticate.
- **Database:** SQLite locally (path from `SQLITE_PATH`); Postgres when `DATABASE_URL` is set (hosted on Neon).
- **Hosting:** UI on Vercel, API on Render (gunicorn + WhiteNoise), database on Neon. The configured API start command runs migrations and `seed_demo` before gunicorn.

## 3. Data model

| Model | Purpose |
|---|---|
| `User` | Extends Django's user with `role` (admin / auditor / technician) |
| `Location` | One row per grid cell: code, column, row, `is_transfer_point` |
| `Pallet` | Stock record: pallet number, barcode, item, quantity, location, loaded by/at, unloaded by/at. A pallet is **active** while `unloaded_at` is null |
| `StockEvent` | LOAD/UNLOAD record with a snapshot of the pallet's details and who performed it; the application exposes no event edit/delete endpoint |
| `Shuttle` | One row: identifier, status, battery percentage (read-only through the API) |
| `OccupancySnapshot` | One row per date with the end-of-day occupied count |

Partial unique constraints (active pallets only) guarantee one pallet per location and exact-value uniqueness for active pallet numbers and barcodes. API validation checks pallet numbers and barcodes case-insensitively before insertion, but the database constraints are case-sensitive, so a concurrent insert differing only by letter case is not prevented by those constraints. After unload, the same values can be loaded again.

## 4. Permissions

| Capability | Admin | Auditor | Technician |
|---|:-:|:-:|:-:|
| Login, map, pallet details, shuttle | Yes | Yes | Yes |
| Load / unload | Yes | No | Yes |
| Auditor dashboard (statistics, chart, inventory, events) | Yes | Yes | No |
| User administration | Yes | No | No |

Permissions are enforced in the API with permission classes based on `User.role` (403 for an authenticated user without the role, 401 without a valid token). The UI hides controls and guards routes to match, but is not the security boundary.

## 5. Workflows

**Load.** A technician or admin submits pallet number, barcode, item name, quantity and destination. The service normalizes input (trim, upper-case destination), validates it, then within one database transaction checks the destination and the identifiers, creates the pallet and a LOAD event, and updates today's occupancy snapshot. If any step fails, nothing is saved.

**Unload.** The service finds the active pallet at the selected location, marks it unloaded (who/when), records an UNLOAD event and updates today's snapshot, all in one transaction.

**Cross-session updates.** The map polls every 3 seconds (within the 5-second requirement), pauses in background tabs, and refreshes immediately after the user's own operations. If polling fails, the UI shows a retry banner and recovers automatically.

**User administration (admin).** Create users, change role, set or reset a password, and remove access. "Remove access" deactivates the account (`is_active=false`) and deletes its tokens, so audit records that reference the user stay intact. An admin cannot deactivate or demote themselves, nor the last active admin. Passwords need at least 12 characters and pass Django's validators.

**Setup and seeding.** `seed_demo` ensures the 25 locations and the shuttle exist. For each role, it uses the configured `EVAL_*_USERNAME` or its `demo_*` fallback; if that role's password variable is missing, it skips that account. With stable usernames and passwords, reruns update the corresponding demo accounts. Sample pallets and LOAD events are created only when the database has no pallets and no stock events. Missing snapshot rows for the six sample-history dates are added, and today's snapshot is updated on every run. Changing a configured username can create another demo account; the command does not overwrite existing pallet or stock-event records.

## 6. Validation and failure handling

| Case | Result |
|---|---|
| Missing required field; pallet number outside 1–32 allowed characters; barcode outside 4–64 allowed characters; item name outside 1–120 characters; quantity not an integer from 1 to 100000 | 400 with per-field messages |
| Destination outside `[A-E][1-5]`, nonexistent, or A1 | 400 |
| Destination already occupied | 409 |
| Pallet number or barcode already active in the warehouse | 409 |
| Unload of an empty location | 409 |
| No/invalid token | 401 (UI logs out) |
| Role not allowed | 403 |

The API stringifies and trims pallet number, barcode, item name and destination values before validation; non-string JSON values for these fields may be coerced to text. Quantity must be a JSON integer.

Handled API errors (validation, authentication, permission and expected business conflicts) use the JSON shape `code`, `message`, `fields`; an unexpected server exception may use Django's default 500 handling. The load dialog stays open on failure, keeps the input and displays the server message and any returned field errors. Another session occupying the selected destination before submit receives a 409, and the UI refreshes the map.

**Concurrency.** Operations run in atomic transactions. On PostgreSQL the destination row is locked with `select_for_update`; SQLite ignores row locks, so there the partial unique constraints are what prevent two pallets in one location, and an `IntegrityError` is translated into the same 409 response.

## 7. History chart

- A day's value is the **number of occupied storage locations at the end of that calendar day** (Asia/Kolkata); free capacity is 24 minus occupied.
- Every load or unload updates today's snapshot, so the last write of the day is the end-of-day value. The history endpoint carries forward the previous value when a date has no snapshot among the records it loads.
- **Today's point is always computed live**, so the chart's last point equals the summary cards and the map.
- The six days before today are **deterministic synthetic sample data** created by `seed_demo` when those dates have no snapshot. Only today's point reflects real current stock; earlier points are not derived from stock events.
- The current history query loads snapshots from the first day of the current month. If the seven-day chart crosses into the previous month, it does not load that month's snapshots; missing dates at the start of the chart can therefore display as zero instead of carrying forward the previous month's final value.

## 8. Assumptions

- Operations are instantaneous; there is no queueing, shuttle movement or hardware failure.
- Pallet number and barcode must each be unique among pallets currently in the warehouse, and may be reused after unload.
- Quantity is a whole number of units.
- One shuttle exists and its values are stored data only.
- Synthetic data only.

## 9. Trade-offs

- Polling instead of WebSockets: simpler and reliable on free hosting, at the cost of up to 3 seconds of latency and constant light traffic.
- Token auth without expiry: simple, but a stolen token stays valid until logout, password reset or deactivation.
- Soft-deactivating users and keeping unloaded pallets preserves history at the cost of extra rows.
- Free-tier hosting can sleep after inactivity, delaying the first request; actual sleep and startup times depend on the provider and current plan.

## 10. Deferred work

Token expiry and login throttling, WebSockets or server-sent events, pagination for large inventories, audit export, and a destructive reset command for evaluation databases.