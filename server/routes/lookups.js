// routes/lookups.js: read-only lists that fill the dropdowns in the forms.
import { Router } from "express";
import { pool } from "../db.js";
import { sendError } from "../errors.js";

const router = Router();

const LOOKUPS = {
  students: `SELECT s.student_id, s.school_id,
                    CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) AS full_name,
                    p.program_code, s.section
             FROM student s
             JOIN program p ON p.program_id = s.program_id
             ORDER BY s.last_name, s.first_name`,
  terms: `SELECT term_id, semester, school_year
          FROM academic_term
          ORDER BY term_id DESC`,
  purposes: `SELECT purpose_id, purpose_name, amount
             FROM payment_purpose
             ORDER BY purpose_id`,
  cashiers: `SELECT cashier_id, CONCAT_WS(' ', first_name, last_name) AS full_name
             FROM cashier
             ORDER BY cashier_id`,
  counters: `SELECT counter_id, counter_number, status
             FROM cashier_counter
             ORDER BY counter_number`,
};

// GET /api/students, /api/terms, /api/purposes, /api/cashiers, /api/counters
for (const [name, sql] of Object.entries(LOOKUPS)) {
  router.get(`/${name}`, async (req, res) => {
    try {
      const { rows } = await pool.query(sql);
      res.json(rows);
    } catch (err) {
      sendError(res, err, `Could not load ${name}`);
    }
  });
}

export default router;
