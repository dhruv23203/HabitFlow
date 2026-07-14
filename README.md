# HabitFlow

HabitFlow is a full-stack habit tracking dashboard built with Next.js, React, Prisma, SQLite, NextAuth, Tailwind CSS, shadcn-style UI primitives, Framer Motion, Zustand, Recharts, and date-fns.

The app lets users create an account, login, create habits, mark daily completions, track streaks, view analytics, use a focus timer, write weekly reflections, and manage their profile.

## Main Features

- Email and password authentication with NextAuth credentials.
- User registration with hashed passwords using bcrypt.
- Protected dashboard routes that require a logged-in session.
- Habit CRUD: create, read, update, and delete habits.
- Daily habit completion logging.
- Automatic current and longest streak recalculation.
- Dashboard summary cards for completion rate, streaks, momentum, and productivity score.
- Category filters and search for habits.
- Analytics charts for daily completions and streaks.
- Activity heatmap for recent completion history.
- Focus mode with a Pomodoro-style timer.
- Weekly review page with stats, chart, motivational copy, and daily reflections.
- Profile page with account stats, password change UI, account deletion, and achievement display.
- Dark theme styling with a theme toggle in the top bar.

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js App Router |
| UI | React, Tailwind CSS, shadcn-style components, Radix primitives, lucide-react |
| Animation | Framer Motion |
| Charts | Recharts |
| Auth | NextAuth credentials provider |
| Password hashing | bcrypt |
| Database ORM | Prisma |
| Database | SQLite |
| Client state | Zustand |
| Dates | date-fns |
| Language | TypeScript |
| Linting | ESLint with Next.js config |

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file if you do not already have one:

```bash
# .env.local
NEXTAUTH_SECRET="replace-this-with-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"
```

The Prisma schema uses SQLite with `file:./dev.db`, so the active database is stored next to the schema at `prisma/dev.db`.

Generate Prisma Client and sync the database schema:

```bash
npx prisma generate
npx prisma db push
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Available Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Builds the production app. |
| `npm run start` | Starts the production server after a build. |
| `npm run lint` | Runs ESLint over the project. |

## Project Structure

```text
habit-tracker/
  app/                    Next.js App Router pages, layouts, and API routes
  components/             Reusable dashboard, chart, habit, layout, and UI components
  hooks/                  Zustand store for habit-related client state
  lib/                    Shared auth, Prisma, and utility helpers
  prisma/                 Prisma schema and SQLite database
  public/                 Static SVG assets from the starter project
  types/                  Shared TypeScript interfaces
  components.json         shadcn configuration
  eslint.config.mjs       ESLint setup
  next.config.ts          Next.js config
  package.json            Dependencies and npm scripts
  postcss.config.mjs      Tailwind/PostCSS setup
  tsconfig.json           TypeScript setup and path aliases
```

## Application Flow

1. A visitor lands on `/`.
2. `app/page.tsx` checks the server session.
3. Logged-in users are redirected to `/dashboard`; guests see `LandingHero`.
4. New users sign up at `/signup`.
5. `SignupForm` posts to `/api/auth/register`, then signs the user in with NextAuth.
6. Existing users login at `/login`.
7. `LoginForm` calls NextAuth `signIn("credentials")`.
8. NextAuth validates the password with bcrypt and stores the user id in the JWT/session.
9. `app/dashboard/layout.tsx` protects all dashboard pages by checking the session.
10. Dashboard pages fetch data with Prisma on the server or through API routes from client components.
11. Habit changes are persisted in SQLite through Prisma-backed API routes.

## Routes

| Route | File | Purpose |
| --- | --- | --- |
| `/` | `app/page.tsx` | Landing route. Redirects authenticated users to the dashboard. |
| `/login` | `app/login/page.tsx` and `app/login/form.tsx` | Sign-in screen and credentials form. |
| `/signup` | `app/signup/page.tsx` and `app/signup/form.tsx` | Registration screen and account creation form. |
| `/dashboard` | `app/dashboard/page.tsx` and `app/dashboard/client.tsx` | Main dashboard summary with stats, progress rings, and today's habit list. |
| `/dashboard/habits` | `app/dashboard/habits/page.tsx` | Habit management page. |
| `/dashboard/analytics` | `app/dashboard/analytics/page.tsx` and `client.tsx` | Charts, heatmap, and insight cards. |
| `/dashboard/focus` | `app/dashboard/focus/page.tsx` | Focus timer plus today's checklist. |
| `/dashboard/review` | `app/dashboard/review/page.tsx` and `client.tsx` | Weekly review, daily breakdown, and reflection journal. |
| `/dashboard/profile` | `app/dashboard/profile/page.tsx` and `client.tsx` | Account stats, password form, achievements, and account deletion. |

## API Routes

| Method and route | File | Purpose |
| --- | --- | --- |
| `GET /api/habits` | `app/api/habits/route.ts` | Returns the user's habits, today's logs, streaks, and recent logs for heatmaps. |
| `POST /api/habits` | `app/api/habits/route.ts` | Creates a habit and an initial streak record. |
| `PUT /api/habits` | `app/api/habits/route.ts` | Updates a habit by id. |
| `DELETE /api/habits?id=...` | `app/api/habits/route.ts` | Deletes a habit by id. Cascade deletes related logs and streaks. |
| `POST /api/habits/log` | `app/api/habits/log/route.ts` | Upserts a habit log for a date and recalculates the habit streak. |
| `GET /api/reflections` | `app/api/reflections/route.ts` | Returns the latest 10 reflections for the signed-in user. |
| `POST /api/reflections` | `app/api/reflections/route.ts` | Creates or updates a reflection for one date. |
| `POST /api/auth/register` | `app/api/auth/register/route.ts` | Creates a user with a hashed password. |
| `GET/POST /api/auth/[...nextauth]` | `app/api/auth/[...nextauth]/route.ts` | NextAuth handler for credentials auth and session handling. |
| `PUT /api/profile` | `app/api/profile/route.ts` | Changes the signed-in user's password. |
| `DELETE /api/profile` | `app/api/profile/route.ts` | Deletes the signed-in user's account. |

## Database Schema

The Prisma schema lives in `prisma/schema.prisma`.

### `User`

Stores the account record.

- `id`: unique user id.
- `email`: unique login email.
- `password`: bcrypt-hashed password.
- `createdAt`: account creation timestamp.
- Relations: habits, reflections, and achievements.

### `Habit`

Stores each habit owned by a user.

- `userId`: links the habit to a user.
- `name`: habit title.
- `description`: optional extra detail.
- `color`: visual accent color.
- `icon`: stored icon name, currently defaulted to `activity`.
- `frequency`: `daily` or `weekly`.
- `goal`: numeric goal, default `1`.
- `difficulty`: `easy`, `medium`, or `hard`.
- `priority`: `low`, `medium`, or `high`.
- `category`: health, fitness, learning, productivity, or mindfulness.
- Relations: logs and streak.

### `HabitLog`

Stores one completion state for one habit on one date.

- `habitId`: links to a habit.
- `date`: date being tracked.
- `completed`: whether the habit was completed.
- Unique rule: one log per habit per date.

### `Streak`

Stores streak counters for a habit.

- `habitId`: one streak row per habit.
- `currentStreak`: consecutive completed days counting backward from today.
- `longestStreak`: best streak ever recorded for that habit.

### `Reflection`

Stores a user's journal entry for a date.

- `userId`: owner.
- `date`: reflection date.
- `content`: reflection text.
- Unique rule: one reflection per user per date.

### `Achievement`

Stores achievements that can be shown on the profile page.

- `userId`: owner.
- `name`: achievement name.
- `unlockedAt`: timestamp.
- Unique rule: one achievement name per user.

The app currently displays achievements, but automatic achievement unlocking logic is not implemented yet.

## Important Source Files

### `app/layout.tsx`

Defines the root HTML shell, loads the Inter font, applies global dark mode classes, adds the global background, and wraps the app in `Providers`.

### `app/globals.css`

Imports Tailwind CSS, animation utilities, and shadcn styles. It also defines theme tokens for light and dark mode, including colors, borders, rings, cards, charts, and sidebar variables.

### `components/ui/providers/SessionProvider.tsx`

Wraps the app in NextAuth's `SessionProvider` so client components can call `useSession`, `signIn`, and `signOut`.

### `lib/auth.ts`

Configures NextAuth.

- Uses the credentials provider.
- Finds users by email.
- Compares submitted passwords with bcrypt.
- Uses JWT sessions.
- Adds `user.id` to the token and session.
- Sends unauthenticated sign-in attempts to `/login`.

### `lib/prisma.ts`

Creates and exports a Prisma Client instance. In development, it stores the client on `globalThis` to avoid creating too many Prisma connections during hot reloads.

### `lib/utils.ts`

Exports `cn`, a small helper that combines `clsx` and `tailwind-merge` so component class names can be conditionally merged without Tailwind conflicts.

### `types/index.ts`

Defines shared TypeScript interfaces for `User`, `Habit`, `HabitLog`, and `Streak`.

## Dashboard Pages

### Main Dashboard

`app/dashboard/page.tsx` is a server component. It:

- Gets the signed-in user.
- Fetches habits, today's logs, and streaks.
- Fetches the last 14 days of completed logs.
- Calculates completion rate, current streak, longest streak, momentum score, and productivity score.
- Serializes date values before passing data to the client component.

`app/dashboard/client.tsx` renders:

- Greeting and rotating quote.
- Summary stat cards.
- Progress rings for today's progress and momentum.
- `HabitList` for today's habits.

### Habit Management

`app/dashboard/habits/page.tsx` renders the habit list with heading text. Most logic is inside `components/HabitList.tsx`.

### Analytics

`app/dashboard/analytics/page.tsx` is a server component. It:

- Loads habits, streaks, and recent logs.
- Builds daily chart data for the last 14 days.
- Builds streak chart data by habit.
- Computes total completions, average completions per day, and best streak.
- Fetches 180 days of logs for the heatmap.

`app/dashboard/analytics/client.tsx` renders stats, charts, the heatmap, and generated insight cards.

### Focus Mode

`app/dashboard/focus/page.tsx` is a client component. It:

- Fetches habits through `/api/habits`.
- Shows the `FocusTimer`.
- Shows a checklist of today's habits.
- Lets users toggle completion from the focus page.

### Weekly Review

`app/dashboard/review/page.tsx` is a server component. It:

- Finds the current week from Monday to Sunday.
- Loads habits and logs for the week.
- Builds a daily completion breakdown.
- Calculates weekly completion rate, total completed, best day, and best streak.
- Loads reflections for the current week.

`app/dashboard/review/client.tsx` renders the weekly chart, stats, motivational quote, reflection text area, and past reflections.

### Profile

`app/dashboard/profile/page.tsx` loads the signed-in user's email, habit count, total completed logs, and achievements.

`app/dashboard/profile/client.tsx` renders account stats, user email, password change UI, achievement cards, and account deletion.

Implementation note: the profile API exposes password updates at `PUT /api/profile`, while the current profile client calls `/api/profile/password`. Align those paths before relying on the password update form.

## Core Components

### `components/HabitList.tsx`

The central habit management component.

- Fetches habits from `/api/habits`.
- Stores habits, logs, and streaks in the Zustand store.
- Provides search by habit name.
- Provides category filters.
- Opens `HabitForm` for creating or editing habits.
- Calls the habit API to create, update, delete, and toggle logs.
- Renders loading, empty, and populated states.

### `components/HabitForm.tsx`

Modal form for creating and editing habits.

It manages fields for:

- Name.
- Description.
- Frequency.
- Difficulty.
- Priority.
- Category.
- Color.

When editing, it fills the form from `initialData`. When creating, it resets to defaults.

### `components/HabitCard.tsx`

Displays one habit row/card.

- Shows completion checkbox.
- Shows habit name and optional description.
- Shows difficulty and priority badges.
- Shows current streak and seven small streak dots.
- Shows edit and delete actions on hover.
- Uses the habit color as a vertical accent bar.

### `components/FocusTimer.tsx`

Pomodoro-style timer with three modes:

- Focus: 25 minutes.
- Short Break: 5 minutes.
- Long Break: 15 minutes.

It tracks selected mode, remaining time, running state, and SVG circular progress.

### `components/AnalyticsChart.tsx`

Reusable Recharts wrapper. It supports bar and line charts, custom tooltip styling, axis styling, and configurable color/label props.

### `components/Heatmap.tsx`

Builds a 15-week activity heatmap from habit logs. It groups completed logs by date, assigns intensity classes based on completion count, and shows hover tooltips.

### `components/ProgressRing.tsx`

Reusable SVG progress ring for percentage values from 0 to 100.

### `components/StatsCard.tsx`

Reusable metric card. It accepts a title, value, lucide icon, optional description, optional trend, and optional custom class name.

### `components/InsightCard.tsx`

Reusable card for analytics insights. It supports three types: `tip`, `trend`, and `warning`.

### `components/layout/Sidebar.tsx`

Dashboard navigation. It highlights the active route and includes a logout button.

### `components/layout/Topbar.tsx`

Top dashboard bar. It shows theme toggle, notifications button, avatar initials, and the current user's email prefix.

## UI Primitive Components

The `components/ui/` folder contains reusable shadcn-style primitives:

- `button.tsx`: variant-based button component using class-variance-authority.
- `card.tsx`: card layout pieces such as header, content, footer, title, and description.
- `dialog.tsx`: Radix dialog wrappers for modals.
- `input.tsx`: styled input element.
- `label.tsx`: Radix label wrapper.
- `avatar.tsx`: avatar, fallback, badge, and group components.
- `dropdown-menu.tsx`: Radix dropdown menu wrappers.
- `progress.tsx`: progress bar primitive.
- `tabs.tsx`: Radix tabs wrappers.
- `providers/SessionProvider.tsx`: NextAuth session provider wrapper.

## State Management

`hooks/useHabits.ts` defines a Zustand store for habit-related client state.

It stores:

- `habits`
- `logs`
- `streaks`
- `isLoading`

It exposes setters and helpers for adding, updating, deleting, and locally toggling habit logs. The source of truth is still the database; the app refreshes state from API responses after writes.

## Habit Logging and Streak Logic

The key streak logic is in `app/api/habits/log/route.ts`.

When a habit is toggled:

1. The client posts `habitId`, `date`, and `completed`.
2. The API normalizes the date with `startOfDay`.
3. Prisma upserts a `HabitLog`, so each habit/date pair has exactly one row.
4. `recalculateStreak` loads completed logs for the habit.
5. It counts backward from today to find consecutive completed days.
6. It compares the new streak with the stored longest streak.
7. Prisma upserts the `Streak` row.
8. The API returns the updated log and streak.

## Styling and Design System

- Tailwind CSS v4 is imported from `app/globals.css`.
- The app uses CSS variables for theme colors.
- `RootLayout` applies `className="dark"` to default the app to dark mode.
- `Topbar` toggles the `dark` class on the document element.
- `lucide-react` provides most icons.
- Framer Motion is used for page, card, form, and timer animations.
- Reusable UI classes are merged with the `cn` helper.

## Development Notes

- Server components fetch secure data directly with Prisma.
- Client components call API routes when they need interactivity or browser-only state.
- Dates passed from server components to client components are converted to ISO strings.
- Protected dashboard pages rely on `getServerSession(authOptions)`.
- Cascade delete rules in Prisma remove related habits, logs, streaks, reflections, and achievements when their parent records are deleted.
- Habit update and delete routes require a session, but production code should also verify that the habit id belongs to the signed-in user.
- Dynamic Tailwind classes such as `bg-${habit.color}-400` may require safelisting or static maps if production builds do not include those generated classes.

## Common Development Tasks

### Add a New Dashboard Page

1. Create a folder under `app/dashboard/`.
2. Add a `page.tsx`.
3. If the page needs server data, fetch it in the server page with Prisma.
4. If the page needs browser state, pass serialized data into a client component.
5. Add the route to `sidebarLinks` in `components/layout/Sidebar.tsx`.

### Add a New API Route

1. Create a `route.ts` file under `app/api/...`.
2. Use `getServerSession(authOptions)` for protected endpoints.
3. Read input from `await req.json()` or URL search params.
4. Use Prisma from `lib/prisma.ts`.
5. Return data with `NextResponse.json(...)`.

### Change the Database Schema

1. Edit `prisma/schema.prisma`.
2. Run `npx prisma db push` for local schema sync.
3. Run `npx prisma generate` if Prisma Client types need regeneration.
4. Update TypeScript interfaces in `types/index.ts` if needed.

## Troubleshooting

### Login or session issues

Check that `.env.local` contains `NEXTAUTH_SECRET` and `NEXTAUTH_URL`, then restart the dev server.

### Database shape does not match the code

Run:

```bash
npx prisma db push
npx prisma generate
```

### Password change does not work

The API route is `PUT /api/profile`, but the profile client currently posts to `/api/profile/password`. Update the client endpoint or add a matching route.

### Empty dashboard after signup

This is expected until the user creates the first habit from the dashboard or habits page.
