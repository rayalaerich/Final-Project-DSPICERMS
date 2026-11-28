# PSU Goa Payment Transactions Manager

> TODO: one-sentence purpose of the app.

**Live URL:** TODO
**Repository:** TODO

## Team and roles
| Member | Role / parts written |
|---|---|
| TODO | TODO |

## Major table: `payment_transaction`
TODO: columns, types, rules.

## API routes
TODO: table of routes (method, route, purpose, success, errors).

## How to run locally
TODO

## Environment variables
See `server/.env.example` and `client/.env.example`.

## Changes from the Database project
1. All column names changed to lowercase snake_case (PostgreSQL folds unquoted names to lowercase). `TransactionStatus` became `status`, matching the ERD.
2. Type changes: AUTO_INCREMENT to SERIAL, DATETIME to TIMESTAMP, DECIMAL to NUMERIC; ENGINE and charset removed.
3. The 5 MySQL triggers were removed; their rules are enforced in the Express API.
4. Added indexes on foreign keys (PostgreSQL does not create them automatically).
5. Added 7 students and 10 transactions (with receipts, releases and audit logs) so the major table has 15+ rows.
6. Student "Test Bscs" renamed to "Rica Dizon" (no test data).
7. Password hashes were not copied; the `password_hash` columns remain but are empty.

## Screenshots
TODO: list, form, mobile view.
