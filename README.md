# Professional Trading Journal Pro

A complete, production-ready trading journal for **Forex, Gold, Day & Swing traders**. Log every trade with full psychology, mindset, improvement and self-rating data, then analyze your performance with rich, interactive dashboards.

Built with **Next.js 15 (App Router) · React 19 · TypeScript · TailwindCSS · ShadCN UI · Recharts · Framer Motion · Prisma · PostgreSQL · NextAuth · Zod**.

---

## Features

- **Authentication** — email/password auth via NextAuth (JWT sessions, bcrypt hashing), with register & login pages and route protection middleware.
- **Trade journaling** — a full form covering trade data, psychology, trader mindset, improvement plan and discipline/emotional-control ratings.
- **Dashboard analytics** — weekly, monthly, yearly and all-time stats: total/winning/losing/break-even trades, win rate, success ratio, profit factor, average risk:reward, best session, best & worst trade, net profit.
- **8 interactive charts** (Recharts): equity curve, win-rate trend, session performance, monthly performance, risk:reward distribution, discipline trend, emotional-control trend, and trading-frequency analysis.
- **Search & filter** — by pair, session, date range, result (win/loss/break-even) and risk:reward range, with live debounced search.
- **Export** — Excel (`.xlsx` via ExcelJS) and PDF (via jsPDF + autotable) of trade history and analytics.
- **Backup system** — download / restore JSON backups, save to local storage, and an auto-backup toggle.
- **Light / Dark / System themes** with a polished glassmorphism UI, smooth animations, and full mobile/tablet/desktop responsiveness.
- **Validation everywhere** — Zod schemas shared between the client forms and API routes.

---

## Tech Stack

| Layer        | Technology                                              |
| ------------ | ------------------------------------------------------- |
| Framework    | Next.js 15 (App Router) + React 19 + TypeScript         |
| Styling      | TailwindCSS v3 + ShadCN UI + Framer Motion              |
| Charts       | Recharts                                                |
| Backend      | Next.js Route Handlers (API routes)                     |
| ORM / DB     | Prisma + PostgreSQL                                     |
| Auth         | NextAuth (Credentials provider, JWT)                    |
| Validation   | Zod + react-hook-form                                   |
| Export       | ExcelJS (Excel), jsPDF + jspdf-autotable (PDF)          |

---

## Project Structure

```
trading-journal-pro/
├── prisma/
│   ├── schema.prisma          # User, Trade, Psychology, Mindset, Improvement, Ratings
│   └── seed.ts                # Demo user + 60 sample trades
├── src/
│   ├── app/
│   │   ├── (auth)/            # /login, /register
│   │   ├── (dashboard)/       # /dashboard, /trades, /trades/new, /trades/[id], /trades/[id]/edit, /analytics, /settings, /profile
│   │   ├── api/               # auth, trades, analytics, export (excel/pdf), backup, profile
│   │   ├── layout.tsx         # Root layout + providers
│   │   └── globals.css        # Theme tokens + utilities
│   ├── components/
│   │   ├── ui/                # ShadCN components
│   │   ├── charts/            # All Recharts charts
│   │   ├── dashboard/         # Stat cards, period stats, recent trades
│   │   ├── layout/            # Sidebar, topbar, theme toggle, user menu
│   │   ├── trades/            # Trade form, trades table, badges
│   │   ├── settings/          # Backup manager, appearance
│   │   └── profile/           # Profile & password forms
│   ├── lib/                   # prisma, auth, analytics, validations, trades, utils, constants
│   ├── types/                 # Shared TS types + next-auth augmentation
│   └── middleware.ts          # Route protection
├── .env.example
└── package.json
```

---

## Getting Started (Local)

### 1. Prerequisites
- Node.js 18.18+ (Node 20/22 recommended)
- A PostgreSQL database (local install, Docker, or a hosted provider)

Quick Postgres via Docker:

```bash
docker run -d --name tj-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_DB=trading_journal \
  -p 5432:5432 postgres:16
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/trading_journal?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="<run: openssl rand -base64 32>"
```

### 4. Set up the database

```bash
npm run db:push      # create tables from the Prisma schema
npm run db:seed      # (optional) seed a demo user + 60 sample trades
```

Demo credentials after seeding: **demo@tradingjournal.pro / demo1234**

### 5. Run

```bash
npm run dev          # http://localhost:3000
```

---

## Scripts

| Script               | Description                                |
| -------------------- | ------------------------------------------ |
| `npm run dev`        | Start the dev server                       |
| `npm run build`      | `prisma generate` + production build       |
| `npm run start`      | Start the production server                |
| `npm run lint`       | Run ESLint                                 |
| `npm run typecheck`  | Run TypeScript type checking               |
| `npm run db:push`    | Push the Prisma schema to the database     |
| `npm run db:migrate` | Create & run a dev migration               |
| `npm run db:seed`    | Seed demo data                             |
| `npm run db:studio`  | Open Prisma Studio                         |

---

## Deployment (Vercel)

1. Push this repo to GitHub/GitLab.
2. Provision a PostgreSQL database (e.g. **Vercel Postgres**, **Neon**, **Supabase**, or **Railway**).
3. Import the project in [Vercel](https://vercel.com/new).
4. Add Environment Variables in the Vercel project settings:
   - `DATABASE_URL` — your production connection string
   - `NEXTAUTH_URL` — your deployed URL (e.g. `https://your-app.vercel.app`)
   - `NEXTAUTH_SECRET` — a long random string (`openssl rand -base64 32`)
5. The `build` script runs `prisma generate` automatically. To create the tables on your production DB, run **once**:
   ```bash
   npx prisma db push        # or: npx prisma migrate deploy (if using migrations)
   ```
   You can run this locally pointed at the production `DATABASE_URL`, or as a Vercel build/deploy step.
6. Deploy. Visit `/register` to create your first account.

> Tip: For connection pooling on serverless (Neon/Supabase), use the pooled connection string for `DATABASE_URL` and the direct string for migrations if needed.

---

## Database Schema (overview)

- **User** — id, name, email, password, role, image, createdAt
- **Trade** — id, userId, date, day, pair, lotSize, tradeDirection, session, marketStructure, bias, biasReason, setupType, openTradeTime, closeTradeTime, holdTime, targetPips, stopLossPips, riskRewardRatio, result, profitLoss, createdAt
- **Psychology** — mistakesMadeToday, biggestMistake, lessonsLearnedToday, workedWell, didntWork
- **Mindset** — moodBeforeTrading, thinkingBeforeTrade, thinkingDuringTrade, thinkingAfterTrade, followedPlan, planExplanation
- **Improvement** — improveTomorrow, rulesNextSession, focusArea
- **Ratings** — disciplineRating, emotionalControlRating

Each of Psychology/Mindset/Improvement/Ratings has a 1:1 relation to a Trade.

---

## License

MIT — use it freely for your own trading.
