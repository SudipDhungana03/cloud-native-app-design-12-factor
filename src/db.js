const { Pool } = require("pg");
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: Number(process.env.DB_POOL_MAX || 10), idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000 });
pool.on("error", error => console.error(JSON.stringify({ level: "error", message: "Unexpected idle PostgreSQL client error", error: error.message })));
module.exports = pool;
