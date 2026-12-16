const fs = require("fs");
const path = require("path");
const pool = require("./db");
const logger = require("./logger");
async function migrate() {
  const file = path.join(__dirname, "..", "migrations", "001_create_students.sql");
  await pool.query(fs.readFileSync(file, "utf8"));
  logger.info("migration_complete", { file: path.basename(file) });
}
migrate().catch(error => { logger.error("migration_failed", { error: error.message }); process.exitCode = 1; }).finally(() => pool.end());
