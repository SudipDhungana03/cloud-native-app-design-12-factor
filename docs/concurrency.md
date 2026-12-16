# Concurrency and scaling

The Compose stack runs multiple stateless app containers behind an Nginx gateway. PostgreSQL is the shared backing service, so replicas see the same student records. The gateway publishes host port 8080 and discovers app replicas through Docker DNS.

Build and start two app instances with:

```sh
docker compose up --build -d --scale app=2
```

Open `http://localhost:8080` as usual. Check replica count with `docker compose ps`. Scale back with `docker compose up -d --scale app=1`.

Keep `DB_POOL_MAX` sized for the total replica count: maximum possible database connections are approximately replicas multiplied by the pool size. Compose is a local demonstration; production traffic routing and capacity management belong to the deployment platform.
