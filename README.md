# Bytely

A full-stack URL shortener built as a Turborepo monorepo. Bytely supports anonymous one-day links, authenticated link management, password-protected redirects, and click analytics powered by Redis + BullMQ.

## Features

### Link shortening
- Create short links from long URLs
- Optional custom aliases (authenticated users)
- Optional expiration date
- Optional max-visit limit
- Optional password protection
- Anonymous links default to 24-hour expiry

### Redirect flow
- `GET /:slug` resolves a short code and redirects to the destination
- Expired or over-limit links redirect to the frontend expired page
- Password-protected links redirect to the frontend verification page
- Redirect lookups are cached in Redis for faster repeat access

### Dashboard & web app
- Register / login
- Create, edit, delete, and list links
- Search, sort, and paginate links
- Copy short URL to clipboard
- Link status badges (active, expired, visit limit reached, password protected)
- Analytics view per link

### Analytics
- Tracks clicks asynchronously through BullMQ
- Stores IP-derived geo data, referrer, device, OS, browser, language, and timezone
- Aggregated analytics endpoint per short link
- Cached analytics responses in Redis

## Monorepo structure

```text
.
├── apps/
│   ├── api/    # NestJS API, Prisma, Redis cache, BullMQ analytics worker
│   ├── web/    # Next.js user-facing app (dashboard, auth, verify, expired)
│   └── docs/   # Next.js API docs UI (loads swagger.json)
├── packages/
│   ├── dto/    # Shared Zod DTO schemas/types
│   ├── ui/     # Shared React UI components
│   ├── eslint-config/
│   └── typescript-config/
├── compose.yml # Local PostgreSQL + Redis
└── turbo.json
```

## Tech stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS 4 (web), shared `@repo/ui`
- **Backend:** NestJS 11, Prisma 7, PostgreSQL
- **Queue / cache:** Redis, BullMQ, ioredis
- **Validation / contracts:** Zod + `nestjs-zod` + shared `@repo/dto`
- **Auth:** JWT (Passport)
- **Docs:** Swagger document generated from API bootstrap, rendered by `apps/docs`
- **Tooling:** Bun workspaces, Turborepo, TypeScript, ESLint, Prettier

## How it works

1. A client creates a short link via `POST /shorten`.
2. The API stores the mapping in PostgreSQL (and hashes password if provided).
3. Visiting `GET /:slug` resolves the link:
   - uses Redis redirect cache when possible
   - enforces expiration / max visits / password rules
   - queues click analytics for async processing
4. The analytics worker enriches events (UA parsing + geo lookup) and stores them in `ShortLinkAnalytics`.
5. The dashboard fetches aggregated analytics from `GET /shortlinkanalytics/:slug`.

## Getting started

### Prerequisites

- [Bun](https://bun.sh/) (repo uses `bun@1.3.13`)
- Docker + Docker Compose (for PostgreSQL and Redis)

### 1. Install dependencies

```bash
bun install
```

### 2. Start infrastructure

```bash
docker compose up -d
```

This starts:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`

### 3. Configure environment variables

Create env files from the examples:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

#### `apps/api/.env`

```env
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/postgres?schema=public"
JWT_SECRET="replace-with-a-secret"
JWT_EXPIRATION="1d"
PORT=3000
FRONTEND_URL="http://localhost:4000"
REDIS_HOST="localhost"
REDIS_PORT=6379
```

#### `apps/web/.env`

```env
NEXT_PUBLIC_BACKEND_URL="http://localhost:3000"
```

> The API validates required env vars on startup (`DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRATION`, `PORT`, `FRONTEND_URL`).

### 4. Set up the database

Generate Prisma client and apply migrations from `apps/api`:

```bash
cd apps/api
bunx prisma generate
bunx prisma migrate deploy
```

For local schema iteration, you can also use:

```bash
bunx prisma migrate dev
```

### 5. Run the apps

From the repo root:

```bash
bun run dev
```

Or run a single app with Turbo filters:

```bash
bunx turbo dev --filter=api
bunx turbo dev --filter=web
bunx turbo dev --filter=docs
```

## Local URLs

- Web app: `http://localhost:4000`
- API: `http://localhost:3000`
- Docs app: `http://localhost:3001`

## Scripts

Root scripts:

```bash
bun run dev          # Run all workspaces in dev mode (Turbo)
bun run build        # Build all apps/packages
bun run lint         # Lint all workspaces
bun run check-types  # Type-check all workspaces
bun run format       # Prettier format for ts/tsx/md
```

Useful app scripts:

```bash
# API (apps/api)
bun run dev
bun run build
bun run test
bun run test:e2e

# Web (apps/web)
bun run dev
bun run build
bun run lint
bun run check-types

# Docs (apps/docs)
bun run dev
bun run build
```

## API overview

### Auth
- `POST /auth/register` — create an account
- `POST /auth/login` — return JWT access token
- `GET /auth/whoami` — current user (JWT required)

### Links
- `POST /shorten` — create a short link (auth optional; anonymous links expire in 24h)
- `GET /shorten/all` — list all links for current user (JWT required)
- `GET /shorten/getLinks?skip=0&take=10` — paginated links (JWT required)
- `PUT /shorten/:slug` — update a link (JWT required, owner only)
- `DELETE /shorten/:slug` — delete a link (JWT required, owner only)
- `GET /shorten/customAliasAvailable/:slug` — check alias availability (JWT required)
- `POST /shorten/verify` — verify password/access for protected links

### Analytics
- `GET /shortlinkanalytics/:slug` — aggregated analytics for a link (JWT required, owner only)

### Redirect
- `GET /:slug` — resolve and redirect to destination
- `GET /` — redirects to configured frontend URL

## Data model (Prisma)

- **User** — account with hashed password and owned links
- **ShortMapping** — short code, redirect URL, expiry, password hash, max visits, visit counters
- **ShortLinkAnalytics** — click records with geo/device/browser/referrer metadata

## Web pages

- `/` — public shortener landing page
- `/login` — sign in
- `/register` — create account
- `/dashboard` — manage links
- `/dashboard/[slug]` — per-link analytics
- `/verify?slug=...` — password verification for protected links
- `/expired` — expired/invalid link destination

## Notes & current limitations

- The root README previously contained Turborepo starter boilerplate; this document reflects the actual project.
- Rate limiting decorators/guards exist in code, but full rate-limiting product features are still in progress (see `TODO.md`).
- API key management, public API platform features, webhooks, geo-routing, QR codes, and deployment hardening are planned but not fully implemented.
- API bootstrap writes a Swagger JSON file to `../docs/public/swagger.json`; keep that path/layout intact when running the API locally.

