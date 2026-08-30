# Deploying FertiShop

This is a Node/Express app with a PostgreSQL database, so you need a host that
runs a persistent Node process (not a static-site host). **Render** is the
easiest free option that also gives you a managed Postgres database in the
same place — steps below use Render, with alternatives noted at the bottom.

## 1. Push this project to GitHub
Render (and most hosts) deploy from a Git repo.
```
git init
git add .
git commit -m "FertiShop app"
```
Create a new repo on GitHub, then:
```
git remote add origin https://github.com/<you>/fertilizer.git
git push -u origin main
```

## 2. Create a Postgres database on Render
1. Go to https://dashboard.render.com → **New** → **PostgreSQL**.
2. Give it a name (e.g. `fertishop-db`), pick the free tier, create it.
3. Once it's up, copy the **Internal Database URL** (or External, if connecting from outside Render) — this is your `DATABASE_URL`.

## 3. Load the schema
With `psql` installed locally:
```
psql "<the External Database URL you copied>" -f schema.sql
```
This creates the `users` and `products` tables and adds a few sample products.

## 4. Create the web service on Render
1. **New** → **Web Service** → connect your GitHub repo.
2. Build command: `npm install`
3. Start command: `npm start`
4. Under **Environment**, add:
   - `DATABASE_URL` = the Internal Database URL from step 2
   - `DB_SSL` = `true`
   - `RAZORPAY_KEY_ID` = your live/test Razorpay Key ID
   - `RAZORPAY_KEY_SECRET` = your live/test Razorpay Key Secret
5. Deploy. Render assigns `PORT` automatically — the app already reads `process.env.PORT`, so no change needed.

Your app will be live at something like `https://fertilizer.onrender.com`.

## Alternatives to Render
- **Railway** (railway.app) — similar flow: New Project → deploy from GitHub → add a Postgres plugin → it auto-injects `DATABASE_URL`.
- **Fly.io** — more control, needs `flyctl launch` + a separate Postgres app (`fly postgres create`).
- **Neon** or **Supabase** — free managed Postgres only; pair with Render/Railway (or Vercel with serverless functions, though this Express app would need adapting) for hosting the Node server itself.

## Before going live, worth knowing
- **Passwords are stored in plain text** in the current `users` table (`server.js` compares `user.password !== password` directly). That's fine for a local demo, but not something to expose publicly with real user data. Say the word if you'd like me to add password hashing (bcrypt) — it's a small change.
- The sample products in `schema.sql` have empty `image_url` fields — update them with real image links once deployed.
