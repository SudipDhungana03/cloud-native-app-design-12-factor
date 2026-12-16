# Presentation walkthrough

1. Start with `docker compose ps` and open `http://localhost:8080`.
2. Add a sample student, edit its semester, search by name, filter by course, then delete it.
3. Restart only the app and show that records remain in PostgreSQL.
4. Follow `docker compose logs -f app` while making a request.
5. Show `.env` and explain how `APP_MESSAGE` can change without rebuilding the image; recreate the app to apply it.
6. Run `docker compose run --rm app npm run migrate` and explain that it is an admin process.
7. Show the `8080:3000` port mapping and `/health` endpoint.
8. Explain that a second independent app process can share the database, while load balancing needs a separate router.

Avoid stopping PostgreSQL until the basic demo is complete; health will report unavailable while its backing service is down.
