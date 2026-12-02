// errors.js: one place that turns errors into short, safe JSON responses (SR5).
// Details go to the server log (console.error), never into the response.

export class HttpError extends Error {
  constructor(status, body) {
    super(body.error);
    this.status = status;
    this.body = body;
  }
}

// Shape used for every 400 (same as Week 17), plus an optional "fields" map
// so the React form can show each message next to its input.
export function validationBody(errors, fields = {}) {
  return { error: "Please fix the highlighted fields", errors, fields };
}

const FK_FIELDS = [
  ["student_id", "Selected student does not exist"],
  ["term_id", "Selected term does not exist"],
  ["purpose_id", "Selected purpose does not exist"],
  ["cashier_id", "Selected cashier does not exist"],
  ["counter_id", "Selected counter does not exist"],
];

export function sendError(res, err, fallbackMessage) {
  if (err instanceof HttpError) {
    return res.status(err.status).json(err.body);
  }

  // PostgreSQL error codes: 23505 = unique violation, 23503 = foreign key violation
  if (err.code === "23505" && err.constraint === "uq_student_term_purpose") {
    return res.status(409).json({
      error: "Already registered. A student can have only one transaction per purpose each term.",
    });
  }
  if (err.code === "23503") {
    const hit = FK_FIELDS.find(([field]) => (err.constraint || "").includes(field));
    if (hit) {
      return res.status(400).json(validationBody([hit[1]], { [hit[0]]: hit[1] }));
    }
    return res.status(409).json({ error: "This record is still in use and cannot be changed" });
  }

  console.error(err);
  return res.status(500).json({ error: fallbackMessage || "Something went wrong" });
}
