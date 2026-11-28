-- =====================================================================
-- database/supabase_seed.sql
-- Data for psu_payment_release_db on Supabase. Run AFTER supabase_schema.sql.
-- Original rows come from db_project.sql; rows marked NEW were added so the
-- major table (payment_transaction) has 15+ realistic rows.
-- Password hashes are intentionally NOT copied (the CRUD app has no login).
-- =====================================================================

INSERT INTO department (department_id, department_name) VALUES
  (1, 'College of Computer Studies'),
  (2, 'College of Education'),
  (3, 'College of Business Management');

INSERT INTO registrar_window (window_id, window_number, status) VALUES
  (1, 1, 'ACTIVE'), (2, 2, 'ACTIVE'), (3, 3, 'ACTIVE');

INSERT INTO program (program_id, program_code, program_name, department_id, window_id) VALUES
  (1, 'BSIT', 'Bachelor of Science in Information Technology', 1, 3),
  (2, 'BSED', 'Bachelor of Secondary Education', 2, 2),
  (3, 'BSBA', 'Bachelor of Science in Business Administration', 3, 2),
  (4, 'BSCS', 'Bachelor of Science in Computer Science', 1, 3);

INSERT INTO academic_term (term_id, semester, school_year) VALUES
  (1, '1st Semester', '2025-2026'),
  (2, '2nd Semester', '2025-2026'),
  (3, '1st Semester', '2026-2027');

INSERT INTO payment_purpose (purpose_id, purpose_name, amount) VALUES
  (1, 'Certificate of Enrollment', 10.00),
  (2, 'Student Sticker', 10.00);

INSERT INTO cashier (cashier_id, first_name, last_name) VALUES
  (1, 'Juan', 'Cashier'), (2, 'Maria', 'Cashier');

INSERT INTO cashier_counter (counter_id, counter_number, status) VALUES
  (1, 1, 'ACTIVE'), (2, 2, 'ACTIVE');

INSERT INTO registrar (registrar_id, first_name, last_name) VALUES
  (1, 'Ana', 'Registrar'), (2, 'Maria', 'Registrar');

INSERT INTO student (student_id, school_id, first_name, middle_name, last_name, program_id, section) VALUES
  (1,  '2024-0001', 'Juan',    'Dela',  'Cruz',       1, '3A'),
  (2,  '2024-0002', 'Maria',   NULL,    'Santos',     1, '3A'),
  (3,  '2024-0003', 'Pedro',   NULL,    'Reyes',      2, '2B'),
  (4,  '2024-0004', 'Ana',     NULL,    'Garcia',     3, '1A'),
  (5,  '2024-0005', 'Carlo',   NULL,    'Mendoza',    1, '3B'),
  (6,  '2024-0006', 'Liza',    NULL,    'Ramos',      2, '2B'),
  (7,  '2024-0007', 'Mark',    NULL,    'Villanueva', 3, '1A'),
  (8,  '2024-0008', 'Joy',     NULL,    'Navarro',    1, '3B'),
  (9,  '2024-0101', 'Rica',    NULL,    'Dizon',      4, '3A'),   -- was 'Test Bscs'
  -- NEW
  (10, '2024-0102', 'Kevin',   'Cruz',  'Lopez',      4, '3A'),
  (11, '2024-0010', 'Jasmine', 'Marie', 'Torres',     2, '2B'),
  (12, '2024-0011', 'Rafael',  NULL,    'Aquino',     3, '1A'),
  (13, '2024-0012', 'Nicole',  NULL,    'Flores',     1, '3A'),
  (14, '2024-0013', 'Daryl',   NULL,    'Castillo',   2, '2A'),
  (15, '2024-0014', 'Katrina', 'Joy',   'Domingo',    3, '1B'),
  (16, '2024-0103', 'Miguel',  NULL,    'Salvador',   4, '3B');

INSERT INTO payment_transaction
  (transaction_id, transaction_reference, student_id, term_id, purpose_id, cashier_id, counter_id, transaction_date, status) VALUES
  (1,  'TXN-2026-0001', 1, 3, 1, 1,    1,    '2026-09-01 09:00:00', 'PAID'),
  (2,  'TXN-2026-0002', 2, 3, 1, 2,    2,    '2026-09-01 09:15:00', 'PAID'),
  (3,  'TXN-2026-0003', 3, 3, 1, 1,    1,    '2026-09-02 10:00:00', 'RELEASED'),
  (4,  'TXN-2026-0004', 4, 3, 2, NULL, NULL, '2026-09-02 10:30:00', 'PENDING'),
  (5,  'TXN-2026-0005', 5, 3, 1, 1,    1,    '2026-09-03 11:00:00', 'PAID'),
  (6,  'TXN-2026-0006', 6, 3, 1, 2,    2,    '2026-09-03 11:30:00', 'RELEASED'),
  (7,  'TXN-2026-0007', 7, 3, 1, NULL, NULL, '2026-09-04 08:30:00', 'PENDING'),
  (8,  'TXN-2026-0008', 8, 3, 2, 1,    1,    '2026-09-04 09:10:00', 'PAID'),
  (9,  'TXN-2026-0009', 1, 3, 2, 1,    1,    '2026-11-19 22:33:46', 'RELEASED'),
  -- NEW
  (10, 'TXN-2026-0010', 9,  3, 1, 2,    2,    '2026-11-20 09:10:00', 'PAID'),
  (11, 'TXN-2026-0011', 10, 3, 1, NULL, NULL, '2026-11-21 08:45:00', 'PENDING'),
  (12, 'TXN-2026-0012', 11, 3, 1, 1,    1,    '2026-11-21 09:30:00', 'PAID'),
  (13, 'TXN-2026-0013', 12, 3, 2, 2,    2,    '2026-11-22 10:05:00', 'RELEASED'),
  (14, 'TXN-2026-0014', 13, 3, 1, 1,    1,    '2026-11-23 08:55:00', 'PAID'),
  (15, 'TXN-2026-0015', 14, 3, 2, NULL, NULL, '2026-11-23 09:40:00', 'PENDING'),
  (16, 'TXN-2026-0016', 15, 3, 1, 2,    2,    '2026-11-24 11:15:00', 'RELEASED'),
  (17, 'TXN-2025-0017', 1,  1, 1, 1,    1,    '2025-08-18 09:20:00', 'RELEASED'),
  (18, 'TXN-2026-0018', 2,  2, 1, 2,    2,    '2026-01-20 10:10:00', 'RELEASED'),
  (19, 'TXN-2026-0019', 16, 3, 1, NULL, NULL, '2026-11-25 08:20:00', 'PENDING');

INSERT INTO payment_receipt (receipt_id, transaction_id, receipt_number, issued_at) VALUES
  (1,  1,  'OR-2026-0001', '2026-09-01 09:05:00'),
  (2,  2,  'OR-2026-0002', '2026-09-01 09:20:00'),
  (3,  3,  'OR-2026-0003', '2026-09-02 10:05:00'),
  (4,  5,  'OR-2026-0005', '2026-09-03 11:05:00'),
  (5,  6,  'OR-2026-0006', '2026-09-03 11:35:00'),
  (6,  8,  'OR-2026-0008', '2026-09-04 09:15:00'),
  (7,  9,  'OR-2026-0009', '2026-11-19 22:34:31'),
  -- NEW
  (8,  10, 'OR-2026-0010', '2026-11-20 09:15:00'),
  (9,  12, 'OR-2026-0012', '2026-11-21 09:35:00'),
  (10, 13, 'OR-2026-0013', '2026-11-22 10:10:00'),
  (11, 14, 'OR-2026-0014', '2026-11-23 09:00:00'),
  (12, 16, 'OR-2026-0016', '2026-11-24 11:20:00'),
  (13, 17, 'OR-2025-0017', '2025-08-18 09:25:00'),
  (14, 18, 'OR-2026-0018', '2026-01-20 10:15:00');

INSERT INTO document_release (release_id, transaction_id, registrar_id, window_id, release_date, school_id_verified) VALUES
  (1, 3,  1, 2, '2026-09-02 10:30:00', '2024-0003'),
  (2, 6,  2, 2, '2026-09-03 13:00:00', '2024-0006'),
  (3, 9,  1, 3, '2026-11-19 22:35:08', '2024-0001'),
  -- NEW
  (4, 13, 2, 2, '2026-11-22 13:20:00', '2024-0011'),
  (5, 16, 1, 2, '2026-11-24 14:00:00', '2024-0014'),
  (6, 17, 1, 3, '2025-08-18 10:30:00', '2024-0001'),
  (7, 18, 2, 3, '2026-01-20 11:00:00', '2024-0002');

INSERT INTO cashier_audit_log (cashier_log_id, cashier_id, transaction_id, action_type, description, action_date) VALUES
  (1,  1, 1,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-09-01 09:03:00'),
  (2,  1, 1,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0001',         '2026-09-01 09:05:00'),
  (3,  2, 2,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-09-01 09:18:00'),
  (4,  2, 2,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0002',         '2026-09-01 09:20:00'),
  (5,  1, 3,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-09-02 10:03:00'),
  (6,  1, 3,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0003',         '2026-09-02 10:05:00'),
  (7,  1, 5,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-09-03 11:03:00'),
  (8,  1, 5,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0005',         '2026-09-03 11:05:00'),
  (9,  2, 6,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-09-03 11:33:00'),
  (10, 2, 6,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0006',         '2026-09-03 11:35:00'),
  (11, 1, 8,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-09-04 09:13:00'),
  (12, 1, 8,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0008',         '2026-09-04 09:15:00'),
  (13, 1, NULL, 'PRINT_LOG',       'Printed Cashier log for BSIT 3A',     '2026-09-01 16:00:00'),
  (14, 1, 9,    'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-11-19 22:34:31'),
  (15, 1, 9,    'ISSUE_RECEIPT',   'Issued receipt OR-2026-0009',         '2026-11-19 22:34:31'),
  -- NEW
  (16, 2, 10, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-11-20 09:13:00'),
  (17, 2, 10, 'ISSUE_RECEIPT',   'Issued receipt OR-2026-0010',         '2026-11-20 09:15:00'),
  (18, 1, 12, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-11-21 09:33:00'),
  (19, 1, 12, 'ISSUE_RECEIPT',   'Issued receipt OR-2026-0012',         '2026-11-21 09:35:00'),
  (20, 2, 13, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-11-22 10:08:00'),
  (21, 2, 13, 'ISSUE_RECEIPT',   'Issued receipt OR-2026-0013',         '2026-11-22 10:10:00'),
  (22, 1, 14, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-11-23 08:58:00'),
  (23, 1, 14, 'ISSUE_RECEIPT',   'Issued receipt OR-2026-0014',         '2026-11-23 09:00:00'),
  (24, 2, 16, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-11-24 11:18:00'),
  (25, 2, 16, 'ISSUE_RECEIPT',   'Issued receipt OR-2026-0016',         '2026-11-24 11:20:00'),
  (26, 1, 17, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2025-08-18 09:23:00'),
  (27, 1, 17, 'ISSUE_RECEIPT',   'Issued receipt OR-2025-0017',         '2025-08-18 09:25:00'),
  (28, 2, 18, 'CONFIRM_PAYMENT', 'Confirmed cash payment of PHP 10.00', '2026-01-20 10:13:00'),
  (29, 2, 18, 'ISSUE_RECEIPT',   'Issued receipt OR-2026-0018',         '2026-01-20 10:15:00');

INSERT INTO registrar_audit_log (registrar_log_id, registrar_id, release_id, action_type, description, action_date) VALUES
  (1,  1, 1,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2026-09-02 10:29:00'),
  (2,  1, 1,    'RELEASE_DOCUMENT', 'Released Certificate of Enrollment', '2026-09-02 10:30:00'),
  (3,  2, 2,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2026-09-03 12:59:00'),
  (4,  2, 2,    'RELEASE_DOCUMENT', 'Released Certificate of Enrollment', '2026-09-03 13:00:00'),
  (5,  1, NULL, 'PRINT_LOG',        'Printed Registrar log for BSED 2B',  '2026-09-03 15:00:00'),
  (6,  1, 3,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2026-11-19 22:35:08'),
  (7,  1, 3,    'RELEASE_DOCUMENT', 'Released COE and student sticker',   '2026-11-19 22:35:08'),
  -- NEW
  (8,  2, 4,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2026-11-22 13:19:00'),
  (9,  2, 4,    'RELEASE_DOCUMENT', 'Released COE and student sticker',   '2026-11-22 13:20:00'),
  (10, 1, 5,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2026-11-24 13:59:00'),
  (11, 1, 5,    'RELEASE_DOCUMENT', 'Released COE and student sticker',   '2026-11-24 14:00:00'),
  (12, 1, 6,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2025-08-18 10:29:00'),
  (13, 1, 6,    'RELEASE_DOCUMENT', 'Released COE and student sticker',   '2025-08-18 10:30:00'),
  (14, 2, 7,    'VERIFY_SCHOOL_ID', 'Verified School ID before release', '2026-01-20 10:59:00'),
  (15, 2, 7,    'RELEASE_DOCUMENT', 'Released COE and student sticker',   '2026-01-20 11:00:00');

-- ---------------------------------------------------------------------
-- Reset the ID counters (we inserted explicit ids, so the next Add
-- would otherwise fail with "duplicate key")
-- ---------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('department', 'department_id'),           (SELECT MAX(department_id) FROM department));
SELECT setval(pg_get_serial_sequence('registrar_window', 'window_id'),         (SELECT MAX(window_id) FROM registrar_window));
SELECT setval(pg_get_serial_sequence('program', 'program_id'),                 (SELECT MAX(program_id) FROM program));
SELECT setval(pg_get_serial_sequence('student', 'student_id'),                 (SELECT MAX(student_id) FROM student));
SELECT setval(pg_get_serial_sequence('academic_term', 'term_id'),              (SELECT MAX(term_id) FROM academic_term));
SELECT setval(pg_get_serial_sequence('payment_purpose', 'purpose_id'),         (SELECT MAX(purpose_id) FROM payment_purpose));
SELECT setval(pg_get_serial_sequence('cashier', 'cashier_id'),                 (SELECT MAX(cashier_id) FROM cashier));
SELECT setval(pg_get_serial_sequence('cashier_counter', 'counter_id'),         (SELECT MAX(counter_id) FROM cashier_counter));
SELECT setval(pg_get_serial_sequence('registrar', 'registrar_id'),             (SELECT MAX(registrar_id) FROM registrar));
SELECT setval(pg_get_serial_sequence('payment_transaction', 'transaction_id'), (SELECT MAX(transaction_id) FROM payment_transaction));
SELECT setval(pg_get_serial_sequence('payment_receipt', 'receipt_id'),         (SELECT MAX(receipt_id) FROM payment_receipt));
SELECT setval(pg_get_serial_sequence('document_release', 'release_id'),        (SELECT MAX(release_id) FROM document_release));
SELECT setval(pg_get_serial_sequence('cashier_audit_log', 'cashier_log_id'),   (SELECT MAX(cashier_log_id) FROM cashier_audit_log));
SELECT setval(pg_get_serial_sequence('registrar_audit_log', 'registrar_log_id'), (SELECT MAX(registrar_log_id) FROM registrar_audit_log));
