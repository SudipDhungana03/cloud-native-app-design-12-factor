# Architecture

```text
Browser ──HTTP :8080──> Nginx gateway ──HTTP──> Express replicas ──DATABASE_URL──> PostgreSQL
                                                       │                               │
                                                       └── static UI and REST API      └── named volume
```

The browser connects to the gateway. Nginx discovers app replicas through Docker DNS and distributes requests between them. Each Express process serves the static UI and REST API, validates requests, and uses parameterized SQL through the `pg` pool. PostgreSQL owns durable records; app processes keep no student data in memory.

Compose provides the `db` hostname on its private network. The app listens on configurable `PORT` (3000 by default); the gateway publishes host port 8080. The database is not published on a host port.

`/health` checks PostgreSQL connectivity. The app health check reports database readiness, and the gateway health check verifies that it can serve requests. Schema changes are applied separately with the migration command.
