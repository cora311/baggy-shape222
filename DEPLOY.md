# SLACK — Baggy Clothing Co. · Going live for free (GitHub + Vercel + Neon)

No credit card, no paid tier anywhere. I can't click through *your*
accounts from here, but this is ~10 minutes of setup:

**Push to GitHub → free Neon Postgres → import repo in Vercel → live.**

> Why not a static site? A static site can't run a backend — no API
> routes, no checkout, no orders, no database. This shop *is* a real
> fullstack app, so it needs a real server. Vercel runs the Next.js
> server for free (as serverless functions) and Neon hosts Postgres
> free. Same result as "a real server and backend", $0/mo.

---

## Step 1 — Push this code to GitHub

The repo is already committed locally on branch `main`. Create an **empty**
repo on github.com (no README/license/gitignore), then from this directory:

```bash
git remote add origin https://github.com/YOUR-USERNAME/slack-baggy-shop.git
git push -u origin main
```

Or with the GitHub CLI:

```bash
gh repo create slack-baggy-shop --public --source=. --remote=origin --push
```

> The local `.env` (sandbox DB credentials) is git-ignored and will
> **not** be pushed. Only `.env.example` ships with the repo.

## Step 2 — Create a free Neon database

1. Sign up at **neon.tech** (free, no card).
2. **New Project** → name it `slack-shop` → region closest to you → Create.
3. Open the **Connection Details** panel and copy the connection string.
   Use the **direct** (non-pooled) URI — it looks like:
   `postgresql://USER:PASSWORD@ep-xxx.us-east-2.aws.neon.tech/app_db?sslmode=require`
4. Keep that string handy — it's your production `DATABASE_URL`.

## Step 3 — Deploy on Vercel

1. Sign up at **vercel.com** (free Hobby plan, no card) and connect GitHub.
2. **Add New → Project → Import** the `slack-baggy-shop` repo.
3. When asked for **Environment Variables**, add:
   - Key: `DATABASE_URL` · Value: the Neon string from step 2.
   - Enable it for **Production, Preview and Development**.
4. Hit **Deploy**. The repo's `vercel.json` already sets the build to:
   `migrate database → seed the 8-product catalog → build`.
   (The seed is idempotent — re-runs never delete orders.)
5. You'll get a live URL like `https://slack-baggy-shop.vercel.app`.

## Step 4 — Verify it worked

- `https://YOUR-APP.vercel.app/api/health` → `{"ok":true}`
- Homepage loads the catalog from **real Neon Postgres**.
- Place a test order, then check Neon Dashboard → Tables → `orders`
  for your row.

## Everyday workflow after launch

```bash
git add -A && git commit -m "describe your change" && git push
```

Every push to `main` redeploys automatically (migrations + seed included).

### Changing the catalog later

Edit `src/db/seed.ts`, then:

```bash
npx drizzle-kit generate   # new migration file in drizzle/
git add -A && git commit -m "update catalog" && git push
```

Vercel applies the migration on the next deploy.

---

## Alternative: Render the manual way (no Blueprint file)

If you'd rather use Render, skip Blueprints entirely and create two free
resources by hand — **Dashboard → New → PostgreSQL** (Free), then
**New → Web Service** (connect the repo, plan: Free) with:

- Build command: `npm ci --include=dev && npm run build`
- Start command: `npx drizzle-kit migrate && npx tsx src/db/seed.ts && npm run start`
  (free instances have no pre-deploy step, so migrate-on-start is the
  workaround — the seed is safe to re-run)
- Env var: `DATABASE_URL` = the Render Postgres "External Database URL"
- Health check path: `/api/health`

Caveats: free web services sleep after ~15 min idle (~30s cold start),
and **free Render Postgres is deleted 30 days after creation** — fine for
testing, not for a real store. Vercel + Neon above has no such expiry,
which is why it's the recommended path.

## Things worth knowing

- **Custom domain:** Vercel → Project → Settings → Domains → add
  `shop.yourdomain.com` (free SSL included), then add the DNS record shown.
- **Free limits:** Vercel Hobby + Neon free tier comfortably handle a
  small shop (hundreds of daily visitors). You'll get emailed before any
  limit bites.
- **No other secrets needed.** `DATABASE_URL` is the only env var.
  Payments are demo-mode (test card `4242 4242 4242 4242`) — wire Stripe
  before taking real money.
