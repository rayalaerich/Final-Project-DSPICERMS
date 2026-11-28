-- =====================================================================
-- database/supabase_schema.sql
-- PostgreSQL (Supabase) version of psu_payment_release_db
-- Digital Student Payment and Document Release Management System
-- Partido State University - Goa Campus
--
-- HOW TO RUN: Supabase -> SQL Editor -> paste this file -> Run.
--             Then run supabase_seed.sql (data + counter reset).
-- WARNING: the DROP below deletes existing tables. Use it only on a
--          fresh/dev project, never after the defense data is final.
-- Triggers are NOT included: their rules are enforced in Express.
-- =====================================================================

DROP TABLE IF EXISTS registrar_audit_log, cashier_audit_log, document_release,
                     payment_receipt, payment_transaction, student, program,
                     registrar, cashier_counter, cashier, payment_purpose,
                     academic_term, registrar_window, department CASCADE;

-- ---------------------------------------------------------------------
-- Lookup / supporting tables
-- ---------------------------------------------------------------------
CREATE TABLE department (
  department_id   SERIAL PRIMARY KEY,
  department_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE registrar_window (
  window_id     SERIAL PRIMARY KEY,
  window_number INT NOT NULL UNIQUE CHECK (window_number > 0),
  status        VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE'))
);

CREATE TABLE program (
  program_id    SERIAL PRIMARY KEY,
  program_code  VARCHAR(20)  NOT NULL UNIQUE,
  program_name  VARCHAR(150) NOT NULL,
  department_id INT NOT NULL REFERENCES department (department_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  window_id     INT NOT NULL REFERENCES registrar_window (window_id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE student (
  student_id    SERIAL PRIMARY KEY,
  school_id     VARCHAR(30) NOT NULL UNIQUE,
  first_name    VARCHAR(50) NOT NULL,
  middle_name   VARCHAR(50),
  last_name     VARCHAR(50) NOT NULL,
  program_id    INT NOT NULL REFERENCES program (program_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  section       VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255)
);

CREATE TABLE academic_term (
  term_id     SERIAL PRIMARY KEY,
  semester    VARCHAR(30) NOT NULL CHECK (semester IN ('1st Semester','2nd Semester','Summer')),
  school_year VARCHAR(20) NOT NULL,
  CONSTRAINT uq_academic_term UNIQUE (semester, school_year)
);

CREATE TABLE payment_purpose (
  purpose_id   SERIAL PRIMARY KEY,
  purpose_name VARCHAR(100) NOT NULL UNIQUE,
  amount       NUMERIC(10,2) NOT NULL CHECK (amount > 0)
);

CREATE TABLE cashier (
  cashier_id    SERIAL PRIMARY KEY,
  first_name    VARCHAR(50) NOT NULL,
  last_name     VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255)
);

CREATE TABLE cashier_counter (
  counter_id     SERIAL PRIMARY KEY,
  counter_number INT NOT NULL UNIQUE CHECK (counter_number > 0),
  status         VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE'))
);

CREATE TABLE registrar (
  registrar_id  SERIAL PRIMARY KEY,
  first_name    VARCHAR(50) NOT NULL,
  last_name     VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255)
);

-- ---------------------------------------------------------------------
-- MAJOR TABLE (full CRUD in the web app)
-- ---------------------------------------------------------------------
CREATE TABLE payment_transaction (
  transaction_id        SERIAL PRIMARY KEY,
  transaction_reference VARCHAR(50) NOT NULL UNIQUE,
  student_id            INT NOT NULL REFERENCES student (student_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  term_id               INT NOT NULL REFERENCES academic_term (term_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  purpose_id            INT NOT NULL REFERENCES payment_purpose (purpose_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  cashier_id            INT REFERENCES cashier (cashier_id) ON DELETE RESTRICT ON UPDATE CASCADE,          -- NULL while PENDING
  counter_id            INT REFERENCES cashier_counter (counter_id) ON DELETE RESTRICT ON UPDATE CASCADE,  -- NULL while PENDING
  transaction_date      TIMESTAMP NOT NULL DEFAULT NOW(),
  status                VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PAID','RELEASED')),
  CONSTRAINT uq_student_term_purpose UNIQUE (student_id, term_id, purpose_id)
);

-- ---------------------------------------------------------------------
-- Dependent tables
-- ---------------------------------------------------------------------
CREATE TABLE payment_receipt (
  receipt_id     SERIAL PRIMARY KEY,
  transaction_id INT NOT NULL UNIQUE REFERENCES payment_transaction (transaction_id) ON DELETE CASCADE ON UPDATE CASCADE,
  receipt_number VARCHAR(50) NOT NULL UNIQUE,
  issued_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE document_release (
  release_id         SERIAL PRIMARY KEY,
  transaction_id     INT NOT NULL UNIQUE REFERENCES payment_transaction (transaction_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  registrar_id       INT NOT NULL REFERENCES registrar (registrar_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  window_id          INT NOT NULL REFERENCES registrar_window (window_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  release_date       TIMESTAMP NOT NULL DEFAULT NOW(),
  school_id_verified VARCHAR(30) NOT NULL REFERENCES student (school_id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE cashier_audit_log (
  cashier_log_id SERIAL PRIMARY KEY,
  cashier_id     INT NOT NULL REFERENCES cashier (cashier_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  transaction_id INT REFERENCES payment_transaction (transaction_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  action_type    VARCHAR(30)  NOT NULL CHECK (action_type IN
                   ('CONFIRM_PAYMENT','UPDATE_TRANSACTION','ISSUE_RECEIPT','CORRECT_RECORD','PRINT_LOG')),
  description    VARCHAR(255) NOT NULL,
  action_date    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE registrar_audit_log (
  registrar_log_id SERIAL PRIMARY KEY,
  registrar_id     INT NOT NULL REFERENCES registrar (registrar_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  release_id       INT REFERENCES document_release (release_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  action_type      VARCHAR(30)  NOT NULL CHECK (action_type IN
                     ('VERIFY_SCHOOL_ID','RELEASE_DOCUMENT','UPDATE_RELEASE','RECORD_RELEASE_ACTION','PRINT_LOG')),
  description      VARCHAR(255) NOT NULL,
  action_date      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------
-- Indexes (PostgreSQL does not auto-index foreign keys like MySQL did)
-- ---------------------------------------------------------------------
CREATE INDEX idx_student_program_section   ON student (program_id, section);
CREATE INDEX idx_pt_status                 ON payment_transaction (status);          -- Phase 4 index
CREATE INDEX idx_pt_term                   ON payment_transaction (term_id);
CREATE INDEX idx_pt_purpose                ON payment_transaction (purpose_id);
CREATE INDEX idx_pt_cashier                ON payment_transaction (cashier_id);
CREATE INDEX idx_pt_counter                ON payment_transaction (counter_id);
CREATE INDEX idx_release_registrar         ON document_release (registrar_id);
CREATE INDEX idx_release_window            ON document_release (window_id);
CREATE INDEX idx_cashier_log_cashier_date  ON cashier_audit_log (cashier_id, action_date);
CREATE INDEX idx_cashier_log_transaction   ON cashier_audit_log (transaction_id);
CREATE INDEX idx_registrar_log_reg_date    ON registrar_audit_log (registrar_id, action_date);
CREATE INDEX idx_registrar_log_release     ON registrar_audit_log (release_id);

-- ---------------------------------------------------------------------
-- Lock the tables from Supabase's public Data API; Express (direct
-- Postgres connection) still has full access.
-- ---------------------------------------------------------------------
ALTER TABLE department          ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrar_window    ENABLE ROW LEVEL SECURITY;
ALTER TABLE program             ENABLE ROW LEVEL SECURITY;
ALTER TABLE student             ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_term       ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_purpose     ENABLE ROW LEVEL SECURITY;
ALTER TABLE cashier             ENABLE ROW LEVEL SECURITY;
ALTER TABLE cashier_counter     ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrar           ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transaction ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_receipt     ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_release    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cashier_audit_log   ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrar_audit_log ENABLE ROW LEVEL SECURITY;
