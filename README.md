# Student Manager — Twelve-Factor Cloud-Native Demo
A student directory built with Node.js, Express, PostgreSQL, Docker Compose, and a responsive vanilla JavaScript interface. This project demonstrates CRUD operations and all twelve factors from the Twelve-Factor App methodology.

## Features
- Add, edit, view, and delete student records
- Search by name, email, or course; filter by course
- Dashboard with student count, course count, and average semester
- Validation for names, email, courses, and semesters; duplicate email rejection
- PostgreSQL persistence, health checks, structured stdout logs, graceful shutdown
- Separate one-off migration command

## Run with Docker
Requires Docker Engine/Desktop with the Compose plugin.
```sh
docker compose up --build -d
docker compose run --rm app npm run migrate
```
Open <http://localhost:8080>. Check services with `docker compose ps`, logs with `docker compose logs -f app`, and health at <http://localhost:8080/health>.
The local `.env` is ignored by Git. Change values there, then recreate the app with `docker compose up -d --force-recreate app`. Demo database credentials are for local use only.

## Run without Docker
Requires Node.js 20+ and PostgreSQL. Copy `.env.example` to `.env`, update `DATABASE_URL`, then run:
```sh
npm install
npm run migrate
npm start
```
Open <http://localhost:3000>.

## API
- `GET /api/students?search=&course=` — list/search/filter
- `GET /api/students/:id` — get one record
- `POST /api/students` — create
- `PUT /api/students/:id` — update
- `DELETE /api/students/:id` — delete
- `GET /api/courses` — course names
- `GET /api/stats` — dashboard counts
- `GET /health` — app/database health
- `GET /api/config` — runtime welcome message

Student fields: `full_name`, `email`, `course`, `semester` (integer 1–12).

## Twelve-Factor evidence
1. **Codebase:** one app repository.
2. **Dependencies:** declared in `package.json`, installed in the container.
3. **Config:** settings come from environment variables.
4. **Backing services:** PostgreSQL is separate and configured through `DATABASE_URL`.
5. **Build, release, run:** build image separately from runtime configuration.
6. **Processes:** app instances are stateless; records live in PostgreSQL.
7. **Port binding:** Express listens on `PORT`; Nginx publishes host port 8080.
8. **Concurrency:** independent app containers share the database; a load balancer distributes traffic.
9. **Disposability:** health check and graceful SIGTERM/SIGINT handling.
10. **Dev/prod parity:** same image and topology can use different configuration.
11. **Logs:** structured events go to stdout/stderr.
12. **Admin processes:** migration runs via `npm run migrate` as a one-off process.

Educational demo only; it does not include authentication, production secret management, backups, or a production load balancer.

### Run multiple app replicas

The Nginx gateway publishes port 8080 and routes requests to independent app containers. To demonstrate Factor 8, run:

```sh
docker compose up --build -d --scale app=2
docker compose ps
```

Both app processes share PostgreSQL and the same runtime configuration. Scale back to one with `docker compose up -d --scale app=1`.

See [the documentation index](docs/index.md) for the architecture, API, operations, and Twelve-Factor notes.

