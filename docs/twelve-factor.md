# Twelve-Factor evidence in this app

1. **Codebase:** one project directory is the application source.
2. **Dependencies:** package manifests declare Express and PostgreSQL client libraries; Docker installs the locked dependencies.
3. **Config:** ports, message, database URL, and pool size come from environment variables.
4. **Backing services:** PostgreSQL is separate and attached through `DATABASE_URL`.
5. **Build, release, run:** the image is built separately from runtime environment values.
6. **Processes:** student data is persisted in PostgreSQL, not app memory.
7. **Port binding:** Express binds to `PORT`; Nginx publishes host port 8080 and forwards to app containers.
8. **Concurrency:** Compose can run independent app replicas behind Nginx, all sharing PostgreSQL.
9. **Disposability:** health checks and SIGTERM/SIGINT handling support clean lifecycle management.
10. **Dev/prod parity:** one image and service shape can use different runtime configuration.
11. **Logs:** structured operational events go to stdout/stderr for Docker collection.
12. **Admin processes:** migrations run as a separate one-off command and record applied SQL files.

Docker is a means of packaging and operating the demo; the evidence is the behavior and design choices listed above.
