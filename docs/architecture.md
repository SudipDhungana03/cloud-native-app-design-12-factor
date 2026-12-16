# Architecture

```text
Browser ──HTTP──> Express app ──DATABASE_URL──> PostgreSQL
                     │                              │
                     └── static UI and REST API     └── named volume
```

The browser receives HTML, CSS, and JavaScript from Express. Frontend operations use same-origin `/api` routes. Express validates requests and uses parameterized SQL through the `pg` pool. PostgreSQL owns durable records; application processes keep no student data in memory.

Compose provides the `db` hostname on its private network. The host reaches Express at port 8080, mapped to the configurable container `PORT` (3000 by default). The database is not published on a host port.

`/health` checks database connectivity. The Compose health check uses this route before reporting the app healthy. Schema changes are applied separately with the migration command.
