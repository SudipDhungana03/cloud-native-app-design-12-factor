# Configuration

Compose reads the root `.env` file automatically. `.env.example` documents the expected keys; keep local secrets in `.env`, which is excluded from Git and the Docker build context.

| Variable | Default | Use |
|---|---|---|
| `NODE_ENV` | `development` | Runtime environment label |
| `PORT` | `3000` | Express listen port inside the container |
| `APP_MESSAGE` | Welcome message | Text shown under the dashboard heading |
| `DATABASE_URL` | Compose PostgreSQL URL | PostgreSQL connection string |
| `DB_POOL_MAX` | `10` | Maximum pooled database connections |

To apply changed values, recreate the app container: `docker compose up -d --force-recreate app`. The image does not need rebuilding for environment-only changes. Use strong managed secrets outside a local classroom demo.
