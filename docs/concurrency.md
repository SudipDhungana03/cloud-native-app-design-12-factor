# Concurrency and scaling

The app is designed to be stateless, so separate containers can read and write the same PostgreSQL records. The existing Compose service publishes one host port and does not configure a load balancer. Starting a second process alone does not distribute requests.

A local second instance can use the Compose network and the same `DATABASE_URL`, with a different host port. In a real deployment, put a reverse proxy or platform router in front of replicas and provide readiness checks. Also size the PostgreSQL connection pool against the total replica count: maximum possible connections are approximately replicas multiplied by `DB_POOL_MAX`.
