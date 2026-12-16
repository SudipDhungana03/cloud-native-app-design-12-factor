# Deploying the frontend and API

This repository is configured for a Vercel static frontend and a Render Express API with Render Postgres.

## Render

1. Import this GitHub repository into Render as a Blueprint. Render reads `render.yaml` and creates the Node web service and PostgreSQL database.
2. Wait for the web service deploy to complete and copy its `onrender.com` URL.
3. The Blueprint uses Render's free web and Postgres plans for a classroom demo. Free Postgres expires 30 days after creation, has no backups, and must not hold important student records. Upgrade before using it for real data.
4. Apply the schema once, using the external database URL from Render's database page. In PowerShell, from this repository:

   ```powershell
   npm ci
   $env:DATABASE_URL = "<Render external database URL, including sslmode=require>"
   npm run migrate
   Remove-Item Env:DATABASE_URL
   ```

   The migration runner records applied files in `schema_migrations`, so rerunning it is safe.

## Vercel

1. Import the same GitHub repository into Vercel. `vercel.json` sets the build command and publishes `public` as the static output directory.
2. Add the Vercel Production environment variable `STUDENT_API_URL` with the Render web service URL, without a trailing slash, such as `https://your-api.onrender.com`.
3. Deploy. The build generates `public/config.js` with that API origin.
4. Copy the Vercel production domain, then set Render's `FRONTEND_ORIGIN` to its exact origin, including `https://` and no trailing slash. Save and redeploy the Render service.
5. Check `https://your-api.onrender.com/health` and open the Vercel site. Add a demo student to confirm the browser can reach the API.

The API only sends CORS permission to the one configured `FRONTEND_ORIGIN`. Local same-origin Compose use does not require this setting.

## Public access

The demo has no authentication or authorization. Anyone who can reach the public API can read, add, edit, or delete records. Use fictional classroom data only. Add authentication and role checks before storing real student records or presenting this as a production system.
