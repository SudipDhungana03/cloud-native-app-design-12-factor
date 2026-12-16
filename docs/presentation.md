# Presentation walkthrough

1. Start with `docker compose ps` and open `http://localhost:8080`.
2. Add a sample student, edit its semester, search by name, filter by course, then delete it.
3. Restart only the app and show that records remain in PostgreSQL.
4. Follow `docker compose logs -f app` while making a request.
5. Show `.env` and explain how `APP_MESSAGE` can change without rebuilding the image; recreate the app to apply it.
6. Run `docker compose run --rm app npm run migrate` and explain that it is an admin process.
7. Show Express binding to `PORT` and the gateway publishing `8080:80`; check `/health`.
8. Run `docker compose up -d --scale app=2` and explain that Nginx routes requests to independent stateless replicas.

Avoid stopping PostgreSQL until the basic demo is complete; health reports unavailable while its backing service is down.
