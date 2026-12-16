# Local development

Install Node.js 20+ and PostgreSQL if running outside Docker. Copy `.env.example` to `.env` and set `DATABASE_URL` to a PostgreSQL URL reachable from the host, then install packages, migrate, and start:

```sh
npm install
npm run migrate
npm run dev
```

The watch mode restarts Node when source changes. For the reproducible container workflow, use `docker compose up --build -d`, then run the migration in a one-off app container. Both workflows use the same Express application and API.
