# Operations cheat sheet

Run commands from the project root.

```sh
docker compose up --build -d
docker compose ps
docker compose run --rm app npm run migrate
```

Open `http://localhost:8080`. Inspect app output with `docker compose logs -f app`; inspect database output with `docker compose logs -f db`. Check readiness at `http://localhost:8080/health`.

`docker compose stop app` and `docker compose start app` demonstrate process shutdown and restart. `docker compose down` stops and removes containers but retains the database volume. Avoid `docker compose down -v` unless deleting the saved records is intended.
