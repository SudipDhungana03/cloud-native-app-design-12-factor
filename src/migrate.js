const fs = require("fs");
const path = require("path");
const pool = require("./db");
const logger = require("./logger");

const migrationsDirectory = path.join(__dirname, "..", "migrations");

async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const files = fs.readdirSync(migrationsDirectory)
    .filter(file => /^\d+.*\.sql$/.test(file))
    .sort();

  for (const filename of files) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const applied = await client.query(
        "SELECT 1 FROM schema_migrations WHERE filename = $1",
        [filename]
      );

      if (applied.rowCount > 0) {
        await client.query("ROLLBACK");
        logger.info("migration_skipped", { filename });
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDirectory, filename), "utf8");
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (filename) VALUES ($1)",
        [filename]
      );
      await client.query("COMMIT");
      logger.info("migration_applied", { filename });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

migrate()
  .catch(error => {
    logger.error("migration_failed", { error: error.message });
    process.exitCode = 1;
  })
  .finally(() => pool.end());
