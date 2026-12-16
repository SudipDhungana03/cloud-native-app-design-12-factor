# Database and migrations

The `students` table stores a generated ID, required name, unique email, course, semester from 1 to 12, and a database-generated timestamp. PostgreSQL indexes name and course for common directory operations.

After starting Compose, apply the schema with `docker compose run --rm app npm run migrate`. The command runs as a short-lived app container and does not run automatically in the web process. The initial migration is safe to repeat because its DDL uses `IF NOT EXISTS`.

Student records live in the named `postgres_data` volume and survive app restarts and `docker compose down`. `docker compose down -v` removes this volume and deletes the demo data. Back up a real deployment using the database provider's backup process; the demo does not configure backups.
