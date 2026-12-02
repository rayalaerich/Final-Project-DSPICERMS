// routes/transactions.js: full CRUD for the major table, payment_transaction.
//
// Rules that used to be MySQL triggers now live here:
//   - status only moves PENDING -> PAID (RELEASED is set by the Registrar, not this app)
//   - PAID needs a cashier and a counter; PENDING has neither
//   - becoming PAID creates a receipt and the cashier audit log entries
//   - only PENDING transactions can be deleted; RELEASED ones are read-only
import { Router } from "express";
import { pool } from "../db.js";
import { HttpError, sendError, validationBody } from "../errors.js";
import { ALL_STATUSES, toPositiveInt, validateTransaction } from "../validation.js";

const router = Router();

// ---------- The one SELECT used by list, search, filters and detail ----------
// The SQL text is fixed (no user input is ever joined into it). The optional filters
// are passed as $1..$4, and NULL means "no filter":
//   $1 search text, $2 status, $3 term id, $4 transaction id
const FIND_TRANSACTIONS_SQL = `
  SELECT pt.transaction_id, pt.transaction_reference,
         pt.student_id, s.school_id,
         CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) AS student_name,
         p.program_code, s.section,
         pt.term_id, t.semester, t.school_year,
         pt.purpose_id, pp.purpose_name, pp.amount,
         pt.cashier_id, CONCAT_WS(' ', c.first_name, c.last_name) AS cashier_name,
         pt.counter_id, cc.counter_number,
         pt.transaction_date, pt.status,
         r.receipt_number, r.issued_at,
         dr.release_date, dr.school_id_verified,
         CONCAT_WS(' ', rg.first_name, rg.last_name) AS registrar_name,
         w.window_number
  FROM payment_transaction pt
  JOIN student s          ON s.student_id = pt.student_id
  JOIN program p          ON p.program_id = s.program_id
  JOIN academic_term t    ON t.term_id = pt.term_id
  JOIN payment_purpose pp ON pp.purpose_id = pt.purpose_id
  LEFT JOIN cashier c          ON c.cashier_id = pt.cashier_id
  LEFT JOIN cashier_counter cc ON cc.counter_id = pt.counter_id
  LEFT JOIN payment_receipt r  ON r.transaction_id = pt.transaction_id
  LEFT JOIN document_release dr ON dr.transaction_id = pt.transaction_id
  LEFT JOIN registrar rg       ON rg.registrar_id = dr.registrar_id
  LEFT JOIN registrar_window w ON w.window_id = dr.window_id
  WHERE ($1::text IS NULL OR pt.transaction_reference ILIKE $1
                          OR s.school_id ILIKE $1
                          OR CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) ILIKE $1)
    AND ($2::text IS NULL OR pt.status = $2)
    AND ($3::int  IS NULL OR pt.term_id = $3)
    AND ($4::int  IS NULL OR pt.transaction_id = $4)
  ORDER BY pt.transaction_date DESC, pt.transaction_id DESC`;

async function findTransactions({ q = null, status = null, termId = null, id = null } = {}) {
  const { rows } = await pool.query(FIND_TRANSACTIONS_SQL, [q, status, termId, id]);
  return rows;
}

async function getTransaction(id) {
  const rows = await findTransactions({ id });
  return rows[0];
}

// ---------- helpers ----------
// Timestamps made by the app are stored in Philippine time: (NOW() AT TIME ZONE 'Asia/Manila')
const pad4 = (n) => String(n).padStart(4, "0");

// SR6: the :id in the URL must be a positive whole number before it reaches SQL.
router.param("id", (req, res, next, value) => {
  const id = toPositiveInt(value);
  if (!id) return res.status(404).json({ error: "Transaction not found" });
  req.transactionId = id;
  next();
});

async function assertCounterActive(client, counterId) {
  const { rows } = await client.query("SELECT status FROM cashier_counter WHERE counter_id = $1", [counterId]);
  if (rows.length && rows[0].status !== "ACTIVE") {
    const message = "Selected counter is not active";
    throw new HttpError(400, validationBody([message], { counter_id: message }));
  }
}

// Called when a transaction becomes PAID: creates the receipt and the two audit log entries.
async function issueReceipt(client, { transactionId, year, purposeId, cashierId }) {
  const { rows } = await client.query("SELECT amount FROM payment_purpose WHERE purpose_id = $1", [purposeId]);
  const amount = Number(rows[0].amount).toFixed(2);
  const receiptNumber = `OR-${year}-${pad4(transactionId)}`;

  await client.query(
    `INSERT INTO payment_receipt (transaction_id, receipt_number, issued_at)
     VALUES ($1, $2, (NOW() AT TIME ZONE 'Asia/Manila'))`,
    [transactionId, receiptNumber]
  );
  await client.query(
    `INSERT INTO cashier_audit_log (cashier_id, transaction_id, action_type, description, action_date)
     VALUES ($1, $2, 'CONFIRM_PAYMENT', $3, (NOW() AT TIME ZONE 'Asia/Manila')),
            ($1, $2, 'ISSUE_RECEIPT',   $4, (NOW() AT TIME ZONE 'Asia/Manila'))`,
    [cashierId, transactionId, `Confirmed cash payment of PHP ${amount}`, `Issued receipt ${receiptNumber}`]
  );
}

// ---------- GET /api/transactions  (list, search, filters) ----------
router.get("/", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
  const status = typeof req.query.status === "string" ? req.query.status.trim().toUpperCase() : "";
  const termRaw = typeof req.query.term_id === "string" ? req.query.term_id.trim() : "";

  const errors = [];
  if (status && !ALL_STATUSES.includes(status)) errors.push("Invalid status filter");
  const termId = termRaw ? toPositiveInt(termRaw) : null;
  if (termRaw && !termId) errors.push("Invalid term filter");
  if (errors.length) return res.status(400).json({ error: "Invalid filter", errors });

  // Escape % and _ so the user's text is searched literally.
  const pattern = q ? `%${q.replace(/[\\%_]/g, "\\$&")}%` : null;

  try {
    res.json(await findTransactions({ q: pattern, status: status || null, termId }));
  } catch (err) {
    sendError(res, err, "Could not load transactions");
  }
});

// ---------- GET /api/transactions/:id ----------
router.get("/:id", async (req, res) => {
  try {
    const record = await getTransaction(req.transactionId);
    if (!record) return res.status(404).json({ error: "Transaction not found" });
    res.json(record);
  } catch (err) {
    sendError(res, err, "Could not load the transaction");
  }
});

// ---------- POST /api/transactions ----------
router.post("/", async (req, res) => {
  const { errors, fields, data } = validateTransaction(req.body);
  if (errors.length) return res.status(400).json(validationBody(errors, fields));

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (data.status === "PAID") await assertCounterActive(client, data.counter_id);

    // Reserve the next id first so the reference number can be built from it.
    const seq = await client.query(`SELECT nextval(pg_get_serial_sequence('payment_transaction', 'transaction_id')) AS id`);
    const id = Number(seq.rows[0].id);
    const reference = `TXN-${data.year}-${pad4(id)}`;

    await client.query(
      `INSERT INTO payment_transaction
         (transaction_id, transaction_reference, student_id, term_id, purpose_id,
          cashier_id, counter_id, transaction_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [id, reference, data.student_id, data.term_id, data.purpose_id,
       data.cashier_id, data.counter_id, data.transaction_date, data.status]
    );
    if (data.status === "PAID") {
      await issueReceipt(client, { transactionId: id, year: data.year, purposeId: data.purpose_id, cashierId: data.cashier_id });
    }
    await client.query("COMMIT");

    res.status(201).json(await getTransaction(id));
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    sendError(res, err, "Could not save the transaction");
  } finally {
    client.release();
  }
});

// ---------- PUT /api/transactions/:id ----------
router.put("/:id", async (req, res) => {
  const { errors, fields, data } = validateTransaction(req.body);
  if (errors.length) return res.status(400).json(validationBody(errors, fields));

  const id = req.transactionId;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const found = await client.query(
      `SELECT transaction_reference, status, counter_id
       FROM payment_transaction WHERE transaction_id = $1 FOR UPDATE`,
      [id]
    );
    if (found.rowCount === 0) throw new HttpError(404, { error: "Transaction not found" });
    const current = found.rows[0];

    if (current.status === "RELEASED") {
      throw new HttpError(409, { error: "Released transactions cannot be edited" });
    }
    if (current.status === "PAID" && data.status === "PENDING") {
      const message = "A PAID transaction cannot go back to PENDING";
      throw new HttpError(400, validationBody([message], { status: message }));
    }
    if (data.status === "PAID" && data.counter_id !== current.counter_id) {
      await assertCounterActive(client, data.counter_id);
    }

    await client.query(
      `UPDATE payment_transaction
       SET student_id = $1, term_id = $2, purpose_id = $3,
           cashier_id = $4, counter_id = $5, transaction_date = $6, status = $7
       WHERE transaction_id = $8`,
      [data.student_id, data.term_id, data.purpose_id,
       data.cashier_id, data.counter_id, data.transaction_date, data.status, id]
    );

    if (current.status === "PENDING" && data.status === "PAID") {
      await issueReceipt(client, { transactionId: id, year: data.year, purposeId: data.purpose_id, cashierId: data.cashier_id });
    } else if (current.status === "PAID" && data.status === "PAID") {
      await client.query(
        `INSERT INTO cashier_audit_log (cashier_id, transaction_id, action_type, description, action_date)
         VALUES ($1, $2, 'UPDATE_TRANSACTION', $3, (NOW() AT TIME ZONE 'Asia/Manila'))`,
        [data.cashier_id, id, `Updated payment transaction ${current.transaction_reference}`]
      );
    }
    await client.query("COMMIT");

    res.json(await getTransaction(id));
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    sendError(res, err, "Could not update the transaction");
  } finally {
    client.release();
  }
});

// ---------- DELETE /api/transactions/:id ----------
router.delete("/:id", async (req, res) => {
  const id = req.transactionId;
  try {
    // Only PENDING rows can be deleted: PAID and RELEASED ones have audit log entries
    // that must be kept as history.
    const result = await pool.query(
      "DELETE FROM payment_transaction WHERE transaction_id = $1 AND status = $2",
      [id, "PENDING"]
    );
    if (result.rowCount === 1) return res.status(204).end();

    const exists = await pool.query("SELECT 1 FROM payment_transaction WHERE transaction_id = $1", [id]);
    if (exists.rowCount === 0) return res.status(404).json({ error: "Transaction not found" });
    res.status(409).json({ error: "Only PENDING transactions can be deleted" });
  } catch (err) {
    sendError(res, err, "Could not delete the transaction");
  }
});

export default router;