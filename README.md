# Signal — Social Media Metrics Dashboard

A full-stack dashboard for tracking and analyzing Twitter/X and Instagram
account performance: follower growth, impressions, engagement, and top
posts, all in one place.

**Stack:** React (Vite) + Tailwind + Recharts · Node.js/Express · PostgreSQL

---

## What's included

- **Backend API** (`/backend`) — Express REST API, PostgreSQL schema +
  migrations, a seed script with realistic sample data, and adapter
  services for the Twitter API v2 and Instagram Graph API.
- **Frontend** (`/frontend`) — React dashboard with an overview page
  (KPIs, growth chart, platform breakdown, top posts), an accounts page
  to connect/remove/sync tracked profiles, and a top-posts page.
- **Mock-data fallback** — If you don't have Twitter/Instagram developer
  credentials, the app **still works end-to-end**: every platform
  adapter automatically generates realistic mock data (follower curves,
  posts, engagement) whenever API keys are missing. Drop in real keys
  later and it switches to live data with no code changes.

---

## Quick start (Docker — easiest)

```bash
docker compose up --build
```

This starts PostgreSQL, runs migrations + seed data, and launches both
servers:
- API: http://localhost:4000
- Dashboard: http://localhost:5173

---

## Quick start (manual)

### 1. Database

Create a PostgreSQL database (locally or via a hosted provider):

```bash
createdb social_dashboard
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # edit DB credentials / API keys if you have them
npm install
npm run migrate           # creates tables
npm run seed               # populates sample accounts, 90 days of metrics, posts
npm run dev                 # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:4000` (see
`vite.config.js`), so no CORS setup is needed in development.

---

## Connecting real Twitter/Instagram data (optional)

By default every account you add uses generated mock data, so the whole
app is usable immediately with zero external accounts. To pull real
data:

1. **Twitter/X** — create a project at https://developer.twitter.com,
   generate a Bearer Token, and set `TWITTER_BEARER_TOKEN` in
   `backend/.env`.
2. **Instagram** — create a Meta app with Instagram Graph API access,
   get a long-lived access token and your Business Account ID, and set
   `INSTAGRAM_ACCESS_TOKEN` / `INSTAGRAM_BUSINESS_ACCOUNT_ID`.

Once set, restart the backend — the adapters in
`backend/services/twitterService.js` and `instagramService.js`
automatically switch from mock to live data. Note that full historical
daily metrics require elevated/analytics API access on both platforms;
without it, the daily trend series is backfilled from mock data while
live profile info and recent posts are real.

An account-level "Sync now" button (Accounts page) re-pulls the latest
profile stats and posts on demand. A cron job (`SYNC_CRON` in `.env`,
default every 6 hours) also syncs all tracked accounts automatically.

---

## API reference

| Method | Endpoint                              | Description                          |
|--------|----------------------------------------|---------------------------------------|
| GET    | `/api/accounts`                        | List tracked accounts                 |
| POST   | `/api/accounts`                        | Add an account `{ platform, username }` |
| GET    | `/api/accounts/:id`                    | Get one account                       |
| DELETE | `/api/accounts/:id`                    | Stop tracking an account              |
| POST   | `/api/accounts/:id/sync`               | Re-sync one account now               |
| GET    | `/api/metrics/:id?range=7d\|30d\|90d`  | Daily metrics time series             |
| GET    | `/api/posts/:id?limit=&sort=`          | Posts for one account                 |
| GET    | `/api/posts/top?limit=`                | Top posts across all accounts         |
| GET    | `/api/analytics/summary?range=`        | KPI totals + period-over-period change|
| GET    | `/api/analytics/growth?range=`         | Per-account follower growth series    |
| GET    | `/api/analytics/platform-breakdown`    | Aggregate engagement per platform     |
| POST   | `/api/xquik/import`                    | Import Xquik tweet exports into posts |

---

## Importing Xquik exports

Use `/api/xquik/import` to load Xquik tweet export rows without adding
developer credentials to the dashboard. The endpoint creates or updates a
tracked `xquik` account, upserts posts, and refreshes daily metrics for the
dashboard charts.

```bash
curl -X POST http://localhost:4000/api/xquik/import \
  -H "Content-Type: application/json" \
  -d '{
    "username": "brand",
    "display_name": "Brand",
    "posts": [
      {
        "tweet_id": "123",
        "tweetText": "Launch recap from Xquik",
        "created_at": "2026-07-01T12:00:00Z",
        "like_count": 42,
        "reply_count": 4,
        "retweet_count": 7,
        "impression_count": 900
      }
    ]
  }'
```

Imports reject payloads above 500 posts and report skipped rows when a record
does not contain usable text.

## Project structure

```
social-dashboard/
├── backend/
│   ├── config/db.js            # PostgreSQL pool
│   ├── db/schema.sql           # table definitions
│   ├── db/migrate.js           # applies schema.sql
│   ├── db/seed.js              # sample data generator
│   ├── services/               # Twitter/Instagram adapters + mock data + sync
│   ├── controllers/            # request handlers
│   ├── routes/                 # Express routers
│   └── server.js               # app entry point
└── frontend/
    ├── src/components/         # KpiCard, GrowthChart, PostsTable, etc.
    ├── src/pages/               # Dashboard, Accounts, TopPosts
    ├── src/services/api.js     # Axios client
    └── src/hooks/useFetch.js   # data-fetching hook
```

## Notes

- Rate limiting, Helmet, and CORS are enabled on the API by default.
- All monetary/engagement figures shown for mock accounts are
  synthetic and regenerate slightly each backend restart if you re-run
  `npm run seed`.
