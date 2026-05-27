# WhiteDot LIMEX Backend

Secure backend API for WhiteDot office workflows: inquiries, quote requests, sample requests, calculator submissions, CRM companies, documents, settings, users, notes, and activity logs.

## Stack

- Node.js + Express + TypeScript
- PostgreSQL on Supabase or Neon
- Prisma ORM
- Zod validation
- JWT auth stored in a secure HTTP-only cookie
- Role-based authorization
- Helmet, CORS whitelist, public route rate limiting

## Setup

```bash
cd server
npm install
cp .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Local frontend should set:

```bash
VITE_API_URL=http://localhost:8080
```

## Environment

Required:

- `DATABASE_URL`
- `JWT_SECRET`
- `FRONTEND_URL`
- `FRONTEND_URLS`
- `NODE_ENV`
- `PORT`
- `ADMIN_SEED_EMAIL`
- `ADMIN_SEED_PASSWORD`

Optional:

- `COOKIE_DOMAIN`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `STORAGE_PROVIDER`
- `STORAGE_BUCKET`

Never commit `.env`.

## Prisma

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:studio
npm run seed
```

The seed command creates or updates a local `SUPER_ADMIN` user using `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD`.

## Local PostgreSQL

If Docker Desktop is installed:

```bash
npm run db:up
npm run prisma:migrate
npm run seed
npm run dev
```

Then verify:

```bash
curl http://localhost:8080/health
curl http://localhost:8080/ready
```

If Docker Desktop is not installed, create a Supabase or Neon PostgreSQL database and paste its connection string into `DATABASE_URL` in `.env`, then run:

```bash
npm run prisma:migrate
npm run seed
npm run dev
```

## API Overview

Auth:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

Public forms:

- `POST /api/public/inquiry`
- `POST /api/public/quote-request`
- `POST /api/public/sample-request`
- `POST /api/public/calculator-submission`

Admin:

- `GET /api/admin/dashboard`
- `/api/inquiries`
- `/api/quote-requests`
- `/api/sample-requests`
- `/api/companies`
- `/api/calculator-submissions`
- `/api/website-settings`
- `/api/documents`
- `/api/activity-log`
- `/api/users`

Admin endpoints require a valid auth cookie. Write actions require staff roles, and user management requires `SUPER_ADMIN`.

## Deployment

Railway or Render:

1. Create a backend service from the repository.
2. Set root directory to `server`.
3. Build command: `npm ci && npm run prisma:generate && npm run build`.
4. Start command: `npm run prisma:deploy && npm run start`.
5. Add environment variables from `.env.example`.
6. Run Prisma migration against Supabase or Neon before production use.

Supabase or Neon:

1. Create a PostgreSQL database.
2. Copy the pooled or direct connection URL to `DATABASE_URL`.
3. Run `npm run prisma:migrate`.
4. Run `npm run seed` for the first admin account.

Frontend:

Set `VITE_API_URL` to the deployed backend origin. Set backend `FRONTEND_URL` to the exact frontend domain, for example `https://yourdomain.com`.
Use `FRONTEND_URLS` for multiple allowed origins, separated by commas. Use `COOKIE_DOMAIN` only when the API and frontend share a parent domain and browser cookie policy requires it.

Render blueprint deployment is available in `render.yaml`. Docker deployment is available through `Dockerfile`.

## Endpoint Reference

See `API.md` for the full endpoint list and request groups.

## Security Notes

- JWT is stored in an HTTP-only cookie, not local storage.
- Production cookies use `secure: true` and `sameSite: none` for cross-origin frontend/API deployments.
- Public form routes are rate-limited.
- All request bodies are validated with Zod.
- Passwords are hashed with bcrypt.
- Prisma is the only SQL access layer.
- Production error responses do not expose stack traces.

## Testing

```bash
npm run lint
npm run test
```

Practical manual checklist:

- Login succeeds for active seeded admin.
- Login fails for bad password.
- `/api/auth/me` rejects unauthenticated requests.
- Public inquiry creation accepts valid input and rejects invalid email.
- Quote request creation rejects invalid quantity.
- `VIEWER` cannot write protected resources.
- `SUPER_ADMIN` can create and deactivate admin users.
