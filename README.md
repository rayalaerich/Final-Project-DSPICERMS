# Digital Student Payment and Release Management System for Student ID Sticker and Certificate of Enrollment (COE) – Partido State University, Goa Campus

A web-based payment transaction management application for Partido State University – Goa Campus. It lets users register, search, filter, view, edit, and delete student payment transactions, while tracking payment status, receipt information, and document-release details.

**Live URL:** https://final-project-dspicerms-frontend.vercel.app  
**Repository:** https://github.com/rayalaerich/Final-Project-DSPICERMS

## Team and roles

| Member | Role / parts written |
|---|---|
| Erich Jane N. Rayala | Sole Developer – Database Design, Frontend Development, Backend Development, API Integration, Testing, and Documentation |

## Application features

- View payment transactions in a searchable and filterable list.
- Search by transaction reference, School ID, or student name.
- Filter transactions by status and academic term.
- Sort the transaction list.
- Register a payment transaction and select student, academic term, purpose, status, and transaction date.
- View transaction details, including student information, payment details, receipt, and any recorded document-release information.
- Edit transactions that have not been released.
- Delete only transactions with `PENDING` status, with a confirmation prompt.
- Display transaction statistics and responsive layouts for smaller screens.
- The Add Transaction form offers **1st Semester, AY 2026–2027** as its current academic term. Existing transactions retain their saved term when edited.

## Major table: `payment_transaction`

`payment_transaction` is the major table of the application. It stores each payment transaction and references the student, academic term, payment purpose, cashier, and cashier counter.

| Column | PostgreSQL type | Rules / description |
|---|---|---|
| `transaction_id` | `SERIAL` | Primary key; automatically generated |
| `transaction_reference` | `VARCHAR(50)` | Required and unique transaction reference |
| `student_id` | `INT` | Required foreign key to `student(student_id)`; delete restricted; update cascades |
| `term_id` | `INT` | Required foreign key to `academic_term(term_id)`; delete restricted; update cascades |
| `purpose_id` | `INT` | Required foreign key to `payment_purpose(purpose_id)`; delete restricted; update cascades |
| `cashier_id` | `INT` | Nullable foreign key to `cashier(cashier_id)`; `NULL` while pending |
| `counter_id` | `INT` | Nullable foreign key to `cashier_counter(counter_id)`; `NULL` while pending |
| `transaction_date` | `TIMESTAMP` | Required; defaults to `NOW()` |
| `status` | `VARCHAR(20)` | Required; defaults to `PENDING`; allowed values: `PENDING`, `PAID`, `RELEASED` |

### Constraints and business rules

- `transaction_id` is the primary key.
- `transaction_reference` must be unique.
- A student can have only one transaction for the same payment purpose in the same academic term. This is enforced by `uq_student_term_purpose` on `(student_id, term_id, purpose_id)`.
- `student_id`, `term_id`, and `purpose_id` are required references.
- `cashier_id` and `counter_id` may be `NULL` while a transaction is `PENDING`.
- A `PAID` transaction requires a cashier and a counter. The selected counter must be active.
- The transaction form/API accepts `PENDING` and `PAID`. `RELEASED` is set by the Registrar process and cannot be selected in the transaction form.
- A transaction may move from `PENDING` to `PAID`; a `PAID` transaction cannot return to `PENDING`.
- `RELEASED` transactions cannot be edited.
- Only `PENDING` transactions can be deleted. `PAID` and `RELEASED` transactions are retained as transaction history.
- When payment is confirmed as `PAID`, the API creates a payment receipt and cashier audit-log entries.
- The transaction details view displays receipt and document-release information when those related records exist.

## API routes

The backend is an Express application. Its local base URL is `http://localhost:3000`; the deployed API base URL is `https://final-project-dspicerms.vercel.app`. Routes below are relative to the `/api` prefix.

### Transactions

| Method | Route | Purpose | Success response | Possible errors |
|---|---|---|---|---|
| `GET` | `/api/transactions` | List transactions; accepts optional `q`, `status`, and `term_id` query parameters | `200 OK` – JSON array | `400` invalid filter; `500` server/database error |
| `GET` | `/api/transactions/:id` | Get one transaction with related student, term, purpose, cashier, counter, receipt, and release details | `200 OK` – JSON object | `404` transaction not found; `500` server/database error |
| `POST` | `/api/transactions` | Create a transaction | `201 Created` – created transaction | `400` validation/reference error; `409` duplicate student-purpose-term transaction; `500` server/database error |
| `PUT` | `/api/transactions/:id` | Update a transaction | `200 OK` – updated transaction | `400` validation or invalid status transition; `404` not found; `409` released transaction or conflict; `500` server/database error |
| `DELETE` | `/api/transactions/:id` | Delete a pending transaction | `204 No Content` | `404` not found; `409` transaction is not `PENDING`; `500` server/database error |

### Lookup routes

These endpoints provide the records used by the frontend form and filters.

| Method | Route | Purpose | Success response | Possible errors |
|---|---|---|---|---|
| `GET` | `/api/students` | Get student options, including School ID, full name, program, and section | `200 OK` – JSON array | `500` server/database error |
| `GET` | `/api/terms` | Get academic term options | `200 OK` – JSON array | `500` server/database error |
| `GET` | `/api/purposes` | Get payment purpose options and amounts | `200 OK` – JSON array | `500` server/database error |
| `GET` | `/api/cashiers` | Get cashier options | `200 OK` – JSON array | `500` server/database error |
| `GET` | `/api/counters` | Get cashier counter options and status | `200 OK` – JSON array | `500` server/database error |

Example filtered request:

```text
GET /api/transactions?q=Juan&status=PAID&term_id=3
```

The `q` parameter searches transaction reference, School ID, and student name. The `status` parameter filters by transaction status, and `term_id` filters by academic term ID.

## How to run locally

### Requirements

- Node.js 20 or later
- npm
- A PostgreSQL database (the project uses Supabase PostgreSQL)

### 1. Clone the repository

```bash
git clone https://github.com/rayalaerich/Final-Project-DSPICERMS.git
cd Final-Project-DSPICERMS
```

### 2. Set up the database

1. Create or open your Supabase project.
2. Open **SQL Editor**.
3. Run `database/supabase_schema.sql` on a fresh/development database.
4. Run `database/supabase_seed.sql` to insert the sample data.

**Warning:** `supabase_schema.sql` contains `DROP TABLE` statements. Running it on a database with data will delete and recreate the listed tables. Do not run it on a database containing final or production data.

### 3. Configure and start the backend

Open a terminal in the repository root:

```bash
cd server
npm install
```

Create `server/.env` using `server/.env.example` as a reference:

```env
DATABASE_URL=your_supabase_postgresql_connection_string
CLIENT_URL=http://localhost:5173
PORT=3000
```

Start the backend:

```bash
npm run dev
```

The API should be available at `http://localhost:3000`.

### 4. Configure and start the frontend

Open a second terminal in the repository root:

```bash
cd client
npm install
```

Create `client/.env` and set the backend URL:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

Keep both terminals running while using the local application.

## Environment variables

See `server/.env.example` and `client/.env.example`.

| Variable | Location | Purpose |
|---|---|---|
| `DATABASE_URL` | `server/.env` | PostgreSQL/Supabase connection string used by the backend |
| `CLIENT_URL` | `server/.env` | Frontend origin allowed by the backend CORS configuration |
| `PORT` | `server/.env` | Local backend port; defaults to `3000` |
| `VITE_API_URL` | `client/.env` | Backend base URL used by the frontend API helper |

Do not commit `.env` files, database passwords, service-role keys, or other credentials. The frontend environment variable is exposed to the browser at build time, so it must contain only the public API base URL, never a secret.

## Deployment

The frontend and backend are deployed as separate Vercel projects.

- **Frontend:** https://final-project-dspicerms-frontend.vercel.app
- **Backend API:** https://final-project-dspicerms.vercel.app

Frontend Vercel configuration:

- Framework preset: `Vite`
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://final-project-dspicerms.vercel.app`

Backend Vercel configuration:

- Root directory: `server`
- Environment variable `DATABASE_URL`: the PostgreSQL connection string
- Environment variable `CLIENT_URL`: the deployed frontend origin

If the frontend domain changes, update the backend `CLIENT_URL` to the new frontend origin and redeploy the backend so the CORS configuration takes effect.

## Changes from the Database project

1. All column names changed to lowercase snake_case (PostgreSQL folds unquoted names to lowercase). `TransactionStatus` became `status`, matching the ERD.
2. Type changes: `AUTO_INCREMENT` to `SERIAL`, `DATETIME` to `TIMESTAMP`, and `DECIMAL` to `NUMERIC`; MySQL `ENGINE` and charset declarations were removed.
3. The five MySQL triggers were removed; their applicable transaction rules are enforced in the Express API.
4. Indexes were added for foreign-key columns because PostgreSQL does not automatically create indexes on referencing columns.
5. The seed data adds seven students and ten transactions, including related receipts, document releases, and audit logs, to bring the major table to at least 15 records.
6. Student `Test Bscs` was renamed to `Rica Dizon`.
7. Password hashes were not copied; the `password_hash` columns remain in the schema but are empty in the seed data.

## Screenshots

### Dashboard / Transaction List
![Dashboard](screenshots/dashboard.png)

### Add Transaction
![Add Transaction](screenshots/add-transaction.png)

### Transaction Details
![Transaction Details](screenshots/transaction-details.png)

### Edit Transaction
![Edit Transaction](screenshots/edit-transaction.png)

### Mobile Responsive View
![Mobile View](screenshots/mobile-view.png)

