# HabitFlow

Track daily and weekly habits, build streaks, and see what's working. Built with Next.js, Postgres (Prisma), NextAuth and Tailwind CSS.

## What it does

- Daily habits, and weekly habits with a target number of times per week.
- Streaks: days in a row for daily habits, weeks that met the target for weekly ones.
- Analytics: completion trend, consistency per habit, a 15-week heatmap and written insights.
- Focus timer next to today's checklist, a weekly review with a journal, reminders in the top bar, and achievements.
- Email and password accounts, with optional Google sign-in.

## Deploy on Vercel

1. In Vercel, choose **Add New > Project** and import this repository. Keep the default settings.
2. Add the environment variable `NEXTAUTH_SECRET`, using the output of `openssl rand -base64 32`.
3. Create the project. The first deployment stops with a message that `DATABASE_URL` is missing, which is expected.
4. In the project, open **Storage**, create a **Neon** Postgres database and connect it. This adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
5. Redeploy. Production builds create and update the database tables by themselves.

Preview deployments never change the database schema. Give them their own database branch (an option when connecting Neon) if they shouldn't share production data.

### Google sign-in (optional)

Create an OAuth client in the Google Cloud console with the redirect address `https://<your-domain>/api/auth/callback/google`, then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The button appears once both are set.

### Custom domain

Set `NEXTAUTH_URL` to the full address, such as `https://habitflow.example.com`, for the Production environment.

## Run it locally

You need Node.js 20.9 or newer and a Postgres database.

```bash
npm install
cp .env.example .env   # then fill it in
npm run db:migrate
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server at http://localhost:3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit tests for dates, streaks, scores and validation |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run db:migrate` | Create and apply a migration after editing `prisma/schema.prisma` |

## How it fits together

- `app/dashboard/*/page.tsx` load data on the server and pass plain values to a client component beside them.
- `app/api/*` handle changes. `lib/api.ts` checks the session, validates the body and formats errors for every route.
- `lib/habit-stats.ts` holds every streak and score. Nothing derived is stored, so numbers can't go stale.
- `lib/dates.ts` explains how days work. Completions are stored as calendar days in the user's own time zone, which the browser reports in the `tz` cookie.
- `lib/session.ts` reads the user on each request, so deleting an account or changing a password ends other sessions at once.
