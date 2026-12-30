import { Router } from "express";
import { db, insertEmail, getEmail } from "./db.js";
import { classifyEmail, CATEGORIES, PRIORITIES } from "./classifier.js";

export const router = Router();

const FIELDS = ["sender", "subject", "body", "received_at", "category", "priority", "deadline", "suggested_reply"];

function validate(data) {
  for (const f of ["sender", "subject", "body"]) {
    if (typeof data?.[f] !== "string" || !data[f].trim()) return `${f} is required`;
  }
  if (data.received_at && Number.isNaN(Date.parse(data.received_at))) return "received_at must be a valid date";
  return null;
}

const match = (list, value) => list.find((x) => x.toLowerCase() === String(value).toLowerCase());

// Load the email for every /:id route
router.param("id", (req, res, next, id) => {
  req.email = getEmail(Number(id) || 0);
  if (!req.email) return res.status(404).json({ error: "Email not found" });
  next();
});

router.post("/", (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  res.status(201).json(insertEmail(req.body));
});

router.post("/import", (req, res) => {
  const list = req.body?.emails;
  if (!Array.isArray(list) || !list.length) return res.status(400).json({ error: "emails must be a non-empty array" });
  const bad = list.findIndex((e) => validate(e));
  if (bad !== -1) return res.status(400).json({ error: `Email ${bad}: ${validate(list[bad])}` });
  const saved = list.map(insertEmail);
  res.status(201).json({ imported: saved.length, emails: saved });
});

// GET /emails?priority=high&category=placement&user_id=1
router.get("/", (req, res) => {
  const where = [];
  const values = [];
  for (const [key, list] of [["priority", PRIORITIES], ["category", CATEGORIES]]) {
    if (req.query[key] === undefined) continue;
    const value = match(list, req.query[key]);
    if (!value) return res.status(400).json({ error: `${key} must be one of ${list.join(", ")}` });
    where.push(`${key} = ?`);
    values.push(value);
  }
  if (req.query.user_id !== undefined) {
    where.push("user_id = ?");
    values.push(Number(req.query.user_id) || 0);
  }
  const sql = `SELECT * FROM emails ${where.length ? "WHERE " + where.join(" AND ") : ""}
               ORDER BY deadline IS NULL, deadline, received_at DESC`;
  res.json(db.prepare(sql).all(...values));
});

router.get("/:id", (req, res) => res.json(req.email));

router.put("/:id", (req, res) => {
  const updated = { ...req.email };
  for (const f of FIELDS) if (req.body?.[f] !== undefined) updated[f] = req.body[f];
  const error = validate(updated);
  if (error) return res.status(400).json({ error });
  for (const [key, list] of [["category", CATEGORIES], ["priority", PRIORITIES]]) {
    if (updated[key] !== null && !list.includes(updated[key])) {
      return res.status(400).json({ error: `${key} must be one of ${list.join(", ")}` });
    }
  }
  db.prepare(`UPDATE emails SET ${FIELDS.map((f) => f + "=?").join(", ")} WHERE id=?`)
    .run(...FIELDS.map((f) => updated[f]), req.email.id);
  res.json(getEmail(req.email.id));
});

router.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM emails WHERE id = ?").run(req.email.id);
  res.status(204).end();
});

router.post("/:id/classify", async (req, res) => {
  try {
    const result = await classifyEmail(req.email);
    db.prepare("UPDATE emails SET category=?, priority=?, deadline=?, suggested_reply=? WHERE id=?")
      .run(result.category, result.priority, result.deadline, result.reply, req.email.id);
    res.json(result); // { category, priority, deadline, reply }
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ error: "Classification failed", details: err.message });
  }
});
