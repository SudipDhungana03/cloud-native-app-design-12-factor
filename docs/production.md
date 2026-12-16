# Production considerations

The same app image can be configured differently per environment. A production deployment should provide strong database credentials through a secret manager, TLS through an ingress or reverse proxy, authentication and authorization, database backups, monitoring, and an explicit scaling strategy.

Keep database connectivity private and size connection pools for all replicas. Run reviewed migrations as a deployment task before directing traffic to a new release. The Compose stack is intended for local demonstration and is not a complete production topology.
