# Troubleshooting

### The browser cannot connect

Check `docker compose ps`, then confirm port 8080 is available and mapped. If you change the host side of the mapping, use that port in the browser.

### The app reports database unavailable

Wait for the database health check, inspect `docker compose logs db`, and confirm `DATABASE_URL` uses hostname `db` inside Compose. Run the migration after the services are healthy.

### The page loads but the list is empty

An empty directory is normal before students are added. If API calls fail, check app logs and confirm the migration ran.

### A rebuild cannot download a base image

Check Docker Desktop connectivity and retry the build. A Docker Hub authentication or TLS timeout can be temporary.

### Student data disappeared

Check whether `docker compose down -v` was used; that command removes the persistent volume. The demo has no backup configuration.
