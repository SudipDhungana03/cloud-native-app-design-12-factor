const express = require("express");
const path = require("path");
const pool = require("./db");
const logger = require("./logger");
const app = express();
const PORT = Number(process.env.PORT || 3000);
const APP_MESSAGE = process.env.APP_MESSAGE || "Welcome to Student Manager";
const columns = "id, full_name, email, course, semester, created_at";
const FRONTEND_ORIGIN = (process.env.FRONTEND_ORIGIN || "").replace(/\/$/, "");
app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (origin && FRONTEND_ORIGIN && origin === FRONTEND_ORIGIN) {
    res.setHeader("Access-Control-Allow-Origin", FRONTEND_ORIGIN);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));
app.use((req, res, next) => {
  const started = Date.now();
  res.on("finish", () => logger.info("http_request", { method: req.method, path: req.originalUrl, status: res.statusCode, duration_ms: Date.now() - started }));
  next();
});
function validateStudent(body = {}) {
  const full_name = String(body.full_name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const course = String(body.course || "").trim();
  const semester = Number(body.semester);
  if (full_name.length < 2 || full_name.length > 100) return { error: "Name must contain 2 to 100 characters." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (course.length < 2 || course.length > 80) return { error: "Course must contain 2 to 80 characters." };
  if (!Number.isInteger(semester) || semester < 1 || semester > 12) return { error: "Semester must be an integer from 1 to 12." };
  return { value: { full_name, email, course, semester } };
}
app.get("/api/config", (req, res) => res.json({ message: APP_MESSAGE }));
app.get("/health", async (req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch (error) { logger.error("health_check_failed", { error: error.message }); res.status(503).json({ status: "unavailable", database: "disconnected" }); }
});
app.get("/api/students", async (req, res, next) => {
  try {
    const search = String(req.query.search || "").trim(), course = String(req.query.course || "").trim();
    const result = await pool.query(`SELECT ${columns} FROM students WHERE ($1='' OR full_name ILIKE '%'||$1||'%' OR email ILIKE '%'||$1||'%' OR course ILIKE '%'||$1||'%') AND ($2='' OR course=$2) ORDER BY id DESC`, [search, course]);
    res.json(result.rows);
  } catch (error) { next(error); }
});
app.get("/api/students/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid student ID." });
  try { const result = await pool.query(`SELECT ${columns} FROM students WHERE id=$1`, [id]); if (!result.rowCount) return res.status(404).json({ error: "Student not found." }); res.json(result.rows[0]); }
  catch (error) { next(error); }
});
app.post("/api/students", async (req, res, next) => {
  const validation = validateStudent(req.body);
  if (validation.error) return res.status(400).json({ error: validation.error });
  try {
    const { full_name, email, course, semester } = validation.value;
    const result = await pool.query(`INSERT INTO students (full_name,email,course,semester) VALUES ($1,$2,$3,$4) RETURNING ${columns}`, [full_name, email, course, semester]);
    res.status(201).json(result.rows[0]);
  } catch (error) { if (error.code === "23505") return res.status(409).json({ error: "A student with this email already exists." }); next(error); }
});
app.put("/api/students/:id", async (req, res, next) => {
  const id = Number(req.params.id), validation = validateStudent(req.body);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid student ID." });
  if (validation.error) return res.status(400).json({ error: validation.error });
  try {
    const { full_name, email, course, semester } = validation.value;
    const result = await pool.query(`UPDATE students SET full_name=$1,email=$2,course=$3,semester=$4 WHERE id=$5 RETURNING ${columns}`, [full_name, email, course, semester, id]);
    if (!result.rowCount) return res.status(404).json({ error: "Student not found." }); res.json(result.rows[0]);
  } catch (error) { if (error.code === "23505") return res.status(409).json({ error: "A student with this email already exists." }); next(error); }
});
app.delete("/api/students/:id", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid student ID." });
  try { const result = await pool.query("DELETE FROM students WHERE id=$1 RETURNING id", [id]); if (!result.rowCount) return res.status(404).json({ error: "Student not found." }); res.status(204).end(); }
  catch (error) { next(error); }
});
app.get("/api/courses", async (req, res, next) => {
  try { const result = await pool.query("SELECT DISTINCT course FROM students ORDER BY course"); res.json(result.rows.map(row => row.course)); }
  catch (error) { next(error); }
});
app.get("/api/stats", async (req, res, next) => {
  try { const result = await pool.query("SELECT COUNT(*)::int AS total_students,COUNT(DISTINCT course)::int AS total_courses FROM students"); res.json(result.rows[0]); }
  catch (error) { next(error); }
});
app.use((error, req, res, next) => { logger.error("request_failed", { error: error.message, path: req.originalUrl }); res.status(500).json({ error: "Internal server error." }); });
const server = app.listen(PORT, "0.0.0.0", () => logger.info("server_started", { port: PORT, environment: process.env.NODE_ENV || "development" }));
let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true; logger.info("shutdown_started", { signal });
  server.close(async () => { try { await pool.end(); logger.info("shutdown_complete"); process.exit(0); } catch (error) { logger.error("shutdown_failed", { error: error.message }); process.exit(1); } });
  setTimeout(() => { logger.error("shutdown_timeout"); process.exit(1); }, 10000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
