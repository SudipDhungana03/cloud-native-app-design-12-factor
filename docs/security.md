# Security and limitations

This is an educational demo. It has no login, authorization, rate limiting, TLS termination, or production secret manager. The sample PostgreSQL password is public demo configuration and must not be reused in a public deployment. Keep `.env` out of Git and use managed secrets for real deployments.

SQL values are passed as query parameters, and the UI escapes student-provided values before rendering them. The API validates fields and PostgreSQL enforces email uniqueness and semester range. These controls do not replace authentication or a production security review.

The app does not configure database backups, high availability, or a production load balancer.
