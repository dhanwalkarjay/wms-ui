# Warehouse Management System Design

## Interpretation

A1 is a transient transfer point and never stores a pallet. The remaining 24 locations hold at most one pallet. Load and unload complete immediately. Unloaded pallet records remain for audit history.

## Architecture

The React/Vite/MUI frontend calls Django REST Framework through a single fetch client. DRF token authentication identifies users, and role permissions use `accounts.User.role`. Load/unload business logic lives in `warehouse/services.py`. The layout adapts the map grid, navigation, dialogs and dashboard to narrow viewports. SQLite is local storage; hosted deployments use `DATABASE_URL` for Postgres.

## Data model

`User` has role-based access. `Location` has code, column, row and transfer-point status. `Pallet` stores the active or unloaded stock record. `StockEvent` is append-only. `Shuttle` contains the read-only shuttle state. `OccupancySnapshot` stores end-of-day occupied counts.

Partial unique constraints allow only one active pallet per location and prevent duplicate active pallet numbers/barcodes.

## Permission matrix

| Capability | Admin | Auditor | Technician |
|---|---|---|---|
| Map, details, shuttle | Yes | Yes | Yes |
| Load/unload | Yes | No | Yes |
| Dashboard | Yes | Yes | No |
| User administration | Yes | No | No |

## Workflows

Load validates, locks/checks the destination, creates the pallet and a LOAD event atomically, then upserts today's snapshot. Unload marks the pallet unloaded and creates an UNLOAD event. The UI polls every three seconds and invalidates immediately after operations.

## Validation

Pallet numbers allow 1–32 alphanumeric, dot, underscore or hyphen characters. Barcodes allow 4–64 of those characters. Item names require 1–120 characters. Quantity must be an integer from 1 to 100000. Destination must be `[A-E][1-5]`, exist, exclude A1 and be free. Conflicts return 409 and fields are mapped into UI errors.

## Concurrency

Atomic transactions protect load/unload. PostgreSQL supports row locks. SQLite ignores `select_for_update`, so partial unique constraints are the effective final race guard.

## History chart

Daily occupied/free values represent the server timezone (Asia/Kolkata) end-of-day count. Free is 24 minus occupied. Each load/unload upserts today's snapshot. Missing past snapshots carry forward the previous value. Today's point is live, not snapshot-derived.

The six past values are deterministic synthetic sample history. Only today's point reflects real current stock.

## Trade-offs

Pallet history is retained, users are soft-deactivated, and tokens do not expire. Login throttling and token expiry are deferred. Polling is used instead of WebSockets. Hardware status is stored, not simulated or integrated.
