<div align="center">

# 🏗️ Betonherstel.nl CRM — Backend API

**One system for a concrete-repair company: from the first website inquiry to the paid invoice.**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-raw%20SQL-4169E1?logo=postgresql&logoColor=white)
![Realtime](https://img.shields.io/badge/Realtime-WebSocket-010101)

</div>

---

## Contents

- [What this is](#what-this-is)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [API overview](#api-overview)
- [Real-time (WebSocket)](#real-time-websocket)
- [Scheduled jobs](#scheduled-jobs)
- [Database](#database)
- [Integrations](#integrations)
- [Security](#security)
- [Deploying (Render + Supabase)](#deploying-render--supabase)
- [Working on the code](#working-on-the-code)
- [More documentation](#more-documentation)

---

## What this is

The REST API behind the Betonherstel.nl CRM. It follows the work of a concrete-repair company end to end:

```
Website form ──▶ Inquiry ──▶ Quotation ──▶ Project ──▶ Planning ──▶ Work order ──▶ Hours ──▶ Invoice ──▶ Payment
                                              │                                                     │
                                              └── subcontractors, purchasing, chat, files ──────────┴──▶ SnelStart (accounting)
```

Five kinds of people use it, each with their own view:

| Who | Role | What they do |
|---|---|---|
| **Beheerder** | `SUPERADMIN`, `ADMIN` | Everything, including settings, money totals and user management |
| **Kantoor** (office) | `OFFICE` | Daily work: inquiries, quotes, projects, planning, invoices |
| **Uitvoerder** (field crew) | `FIELD` | Their own schedule, work orders, hours and photos on a phone |
| **Klant** (customer) | `CUSTOMER` | Customer portal: quotes, projects, invoices, payments, chat |
| **Onderaannemer** (subcontractor) | `SUBCONTRACTOR` | Subcontractor portal: assignments, progress, invoices, chat |

---

## Features

| Area | What it does |
|---|---|
| **Relaties** | Customers, VvE, suppliers and subcontractors with contacts, addresses, duplicate detection and a timeline of everything that happened |
| **Aanvragen** (inquiries) | Leads from the office, the website form, a webhook and the portal; configurable pipeline; photos; automatic follow-up tasks |
| **Offertes** (quotes) | Sections and lines, VAT per rate, margin, PDF, send / accept / reject, revisions, expiry and follow-up reminders |
| **Projecten** | Accepted quote → project, budget and *meerwerk*, files in folders, configurable statuses, financials |
| **Planning** | Calendar views, resource view per employee, double-booking warnings, crew schedule, iCal feed |
| **Werkbonnen** (work orders) | Crew job sheet: checklist, materials, hours, photos, signature, PDF, **offline sync** |
| **Uren** (hours) | Timer and manual entries, weekly approval, employee rates, payroll CSV |
| **Facturen** (invoices) | Manual / quote / project / instalment / final invoices, credit notes, Mollie payment links, reminders, CSV and PDF export |
| **Inkoop** (purchasing) | Purchase orders and supplier invoices with an approval flow |
| **Uitbesteden** | Assignments to subcontractors with their own portal |
| **Abonnementen** | Maintenance contracts, automatic billing, SEPA direct debit via Mollie, planned maintenance visits |
| **Acties & berichten** | Tasks (manual and automatic), comments with @mentions, notifications (in-app and email) |
| **Chat** | Project chat (customer / internal / subcontractor channels) **and** staff chat (one-to-one and groups), live |
| **Dashboard** | Tiles, new inquiries, money totals, warnings, events feed, a day view for the crew |
| **SnelStart** | Bookings pushed from the CRM to the accounting package, with a retry queue and full log |
| **Portals** | Self-service for customers (`/portal`) and subcontractors (`/sub-portal`) |
| **Security** | JWT with refresh, **mandatory 2FA for admins**, rate limits, audit log, encrypted secrets |

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime / language | Node.js 18+, TypeScript (strict, CommonJS) |
| Framework | Express 5 |
| Database | PostgreSQL (Supabase), **raw SQL** through `pg` — no ORM |
| Validation | Zod |
| Auth | JWT (access + refresh), bcrypt, TOTP two-factor |
| Real-time | Native WebSocket (`ws`) on `/ws` |
| Files | Multer (memory) → S3-compatible storage (Supabase Storage) |
| Email | Nodemailer (SMTP) with editable NL / EN templates |
| Payments | Mollie (payments and SEPA direct debit) |
| Accounting | SnelStart B2B API |
| PDF | PDFKit |
| Scheduling | node-cron (Amsterdam time) |
| Push | Firebase Admin (FCM), optional |

---

## Quick start

**Prerequisites:** Node.js 18 or newer, and a PostgreSQL database (a free Supabase project works; a local Postgres with SSL also works).

```bash
# 1. Install
git clone https://github.com/MdAfsarHossain/betonherstel_backend.git
cd betonherstel_backend
npm install

# 2. Configure
cp .env-example .env        # then fill in the values (see below)

# 3. Create / update the database schema
npm run migrate

# 4. Run in development (auto-reload)
npm run dev
```

The API answers on `http://localhost:5000/api/v1` (or your `PORT`). Open `http://localhost:5000/` for a small status page.

**First login.** On every start the server creates a `SUPERADMIN` (`admin@gmail.com`) if none exists. Set `SUPER_ADMIN_PASSWORD` in `.env` to something strong before the first start.
Two-factor authentication is optional for everyone, admins included: each user turns it on or off themselves (`/auth/2fa/setup`, `/auth/2fa/enable`, `/auth/2fa/disable`). Set `ADMIN_2FA_REQUIRED=true` to make it mandatory for admins again.

> **Never commit `.env`.** It is git-ignored. If a key was ever pasted into a chat, a ticket or a commit, rotate it.

---

## Environment variables

`.env-example` lists everything. The ones you need first:

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default `5000`) |
| `DATABASE_URL` | Pooled database connection (Supabase pooler) |
| `DIRECT_URL` | Direct database connection, used for schema setup |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_RESET_PASS_SECRET` | Token secrets |
| `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Token lifetimes (the access lifetime is the inactivity timeout) |
| `ENCRYPTION_KEY` | 64 hex characters (`openssl rand -hex 32`); encrypts 2FA, Mollie and SnelStart secrets |
| `SUPER_ADMIN_PASSWORD` | Password of the seeded super admin |
| `ADMIN_2FA_REQUIRED` | `true` makes 2FA mandatory for admins; unset or `false` (default) keeps it optional |
| `FRONTEND_URL` | Public web app URL, used for links in emails |
| `BASE_URL` | Public URL of this server |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Send email through [Resend](https://resend.com) over HTTPS (works on Render). The from address must be on a domain verified in Resend. When the key is set, SMTP is not used |
| `EMAIL`, `EMAIL_PASSWORD` | SMTP user and (app) password, used only without `RESEND_API_KEY`. Optional `EMAIL_HOST` (default `smtp.gmail.com`) and `EMAIL_PORT` (default `587`) |
| `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_REGION`, `S3_BUCKET_NAME`, `S3_ENDPOINT` | File storage |
| `MOLLIE_API_KEY` | Fallback Mollie key (an admin can also save one in the app; it is stored encrypted) |
| `SNELSTART_SUBSCRIPTION_KEY` | The integration's key from the SnelStart developer portal |
| `WEBSITE_ORIGINS` | Websites allowed to post the public inquiry form from a browser (empty = any) |
| `TRUST_PROXY` | Number of proxies in front of the server (`1` on Render; `0` if reachable directly) |
| `DB_POOL_MAX`, `DIRECT_POOL_MAX` | Connection pool sizes, defaults 5 and 2 (see [Deploying](#deploying-render--supabase)) |
| `FIREBASE_SERVICE_ACCOUNT` | FCM service-account JSON (plain or base64). Push is off without it |

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with auto-reload (`tsx watch`) |
| `npm run build` | Compile TypeScript to `dist/` (`tsc`) |
| `npm start` | Run the compiled server (`node dist/server.js`) |
| `npm run migrate` | Create or update the database schema (`initDatabase()`) |
| `npm run generate <name>` | Generate a new module skeleton (route, controller, service, validation) |

---

## Project structure

```
src/
├── app.ts                  Express app: CORS, parsers, routes, error handler, status page
├── server.ts               Entry point: HTTP server, WebSocket, cron jobs, admin seeding
├── config/
│   ├── index.ts            All environment settings in one object
│   ├── database.ts         Pools, initDatabase(): the whole schema and its migrations
│   └── migrate.ts          `npm run migrate`
└── app/
    ├── errors/             ApiError and the global error handler
    ├── helpers/            catchAsync, sendResponse, jwt, pagination
    ├── lib/                S3, Mollie, PDF building blocks, realtime (WebSocket)
    ├── middlewares/        auth (roles, 2FA), validateRequest, file upload
    ├── modules/            One folder per feature (see below)
    ├── routes/index.ts     Central route registry
    └── utils/              db query() / transaction(), email, money, dates, audit, zip, csv
```

Every module follows the same pattern:

```
modules/<name>/
├── <name>.route.ts         Routes + middleware (auth, validation)
├── <name>.controller.ts    Thin: calls the service, sends the response
├── <name>.service.ts       Business rules + raw SQL
├── <name>.validation.ts    Zod schemas
└── <name>.interface.ts     Types and constant lists (optional)
```

---

## API overview

**Base path:** `/api/v1` · **Auth:** `Authorization: Bearer <accessToken>`

Every answer has the same shape:

```json
{ "success": true, "statusCode": 200, "message": "…", "meta": { "page": 1, "limit": 10, "total": 50, "totalPage": 5 }, "data": { } }
```

Errors: `{ "success": false, "message": "…", "errorMessages": [{ "path": "", "message": "…" }] }`. In production an unexpected error only says `Something went wrong!`; details stay in the server log.

**Sign in:** `POST /auth/login` → (admins) `POST /auth/2fa/...` → access + refresh token. Renew with `POST /auth/refresh-token`. Password reset is an emailed link, not a code.

| Prefix | Module |
|---|---|
| `/auth`, `/user`, `/admin` | Sign-in, 2FA, profile, staff and customer management |
| `/relations` | Customers, suppliers, subcontractors, timeline |
| `/inquiries` | Leads and pipeline |
| `/quotes`, `/catalogue` | Quotations and the item catalogue |
| `/projects`, `/work-orders`, `/hours`, `/planning` | Projects, job sheets, time registration, calendar |
| `/invoices`, `/purchase-orders`, `/supplier-invoices` | Sales and purchasing |
| `/subcontract-assignments` | Work given to subcontractors |
| `/contracts` | Maintenance subscriptions and direct debit |
| `/actions`, `/messages`, `/notifications` | Tasks, comments, notifications (customers and subcontractors have their own list too: `/notifications`, `/notifications/summary`, read / delete) |
| `/chat` | Project chat and staff chat (`/chat/list`, `/chat/conversations`, `/chat/channels/:id/messages`) |
| `/dashboard`, `/settings` | Overview and company settings |
| `/portal`, `/customer-portal` | Customer self-service and the office side |
| `/sub-portal`, `/subcontractor-portal` | Subcontractor self-service and the office side |
| `/snelstart`, `/website-webhook` | Accounting integration and website lead intake |
| `/api/v1/public/inquiries` | Public website form (no login, own rate limit) |
| `/webhooks/mollie`, `/webhooks/website` | Incoming webhooks (mounted before the body parsers) |

> A Postman collection is the easiest way to explore the API. Chat, notifications and the portals also use the WebSocket below.

---

## Real-time (WebSocket)

The server pushes updates over a native WebSocket at **`/ws`**; REST stays the source of truth.

1. Connect to `/ws`, then send `{ "event": "auth", "data": { "token": "<access token>" } }` within 5 seconds.
2. The server answers `auth:ok` and starts sending events to that person only.

Main events: `notification:new` / `notification:unread`, `chat:message`, `chat:chats` (the whole chat list, newest activity first), `chat:chat` (one entry changed), `chat:typing`, `chat:presence`, `chat:read`.
Customers and subcontractors may connect **only** for the project chat.

---

## Scheduled jobs

All times are Europe/Amsterdam. Every job is safe to repeat or run on two servers.

| Time | Job |
|---|---|
| 00:05 daily | Expire quotations whose validity has passed |
| 06:00 daily | Bill maintenance contracts, plan maintenance visits |
| 07:30 daily | Automatic tasks: create new ones, close those no longer needed |
| 08:00 Mon–Fri | Quotation follow-up reminders |
| 09:00 daily | Payment reminders for overdue invoices |
| every minute | Check whether a SnelStart sync is due (default every 15 minutes) |

Most of them can also be started by an admin through a `.../jobs/run` endpoint, for hosts without a long-running process.

---

## Database

- **Raw SQL** with `pg`. Use the `query()` and `transaction()` helpers from `src/app/utils/db.ts`; never import the pool directly.
- **The schema lives in code.** `initDatabase()` in `src/config/database.ts` creates every table, index and enum, and migrates older databases in place. Run it with `npm run migrate`. It is safe to run again.
- **Real PostgreSQL enums** are used for statuses and kinds (invoices, quotes, work orders, hours, chat, notifications, …). Compare them with literals or cast parameters to the enum (`$1::"InvoiceStatus"[]`), never `::text[]`.
- Money is calculated in **integer cents**, VAT once per rate. Dates are `YYYY-MM-DD` strings in Amsterdam time.
- Issued invoices are **locked** (corrections are credit notes) and cannot be deleted, not even directly in the database.
- Document numbers (`OFF-2026-0001`, `2026-0001`, …) come from `document_sequences` in the same transaction as the document, so there are no gaps.

---

## Integrations

| Service | Used for | Notes |
|---|---|---|
| **Mollie** | Payment links, SEPA direct debit | The API key is saved encrypted from the settings screen. The webhook only receives an id and reads the payment back from Mollie |
| **SnelStart** | Accounting | Bookings go from the CRM to SnelStart through a queue. Setup guide: [`docs/SNELSTART.md`](docs/SNELSTART.md) |
| **Resend** (or SMTP) | All emails | Resend when `RESEND_API_KEY` is set, otherwise SMTP. Every email is logged in `email_log`. See the Render note below |
| **S3 / Supabase Storage** | Photos and documents | Files are validated by their real content (JPEG, PNG, WebP, PDF) and limited to 10 MB |
| **Firebase (FCM)** | Push notifications | Optional |

---

## Security

- Passwords hashed with bcrypt; JWT pinned to HS256; sessions end on a password change.
- **Admins must use two-factor authentication** (authenticator app, recovery codes); secrets are encrypted at rest.
- Role checks on every route; people see only their own records (404 instead of 403, so nothing leaks).
- Rate limits on login, the public form and chat; CORS limited to known origins; Helmet headers.
- Staff chats are private to their members, not even a Beheerder can read them.
- Audit log for changes to financial records and settings.
- Hardening rules learned from the security and load audit are listed in `CLAUDE.md` (section 13.9).

---

## Deploying (Render + Supabase)

| Setting | Value |
|---|---|
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Schema | Run `npm run migrate` after every release that changes the database. The server does **not** create the schema on start-up |

Things that have bitten us before:

- **Commit new files.** A new file that is only on your machine builds locally but fails on Render. Check `git status` for `??` under `src/` before pushing.
- **Database connections.** Supabase's pooler allows only a few clients (often 15). Keep `DB_POOL_MAX` below that, divided by the number of server instances, or requests fail with `EMAXCONNSESSION`.
- **Proxy.** Set `TRUST_PROXY=1` on Render, otherwise rate limits can be dodged with a forged `X-Forwarded-For`.
- **Email.** Render **blocks outbound SMTP (ports 25, 465, 587) on free web services**. Emails then time out. Use a paid instance, or an email provider's HTTPS API: set `RESEND_API_KEY` and `RESEND_FROM_EMAIL` to send through Resend. Check `email_log` for `FAILED` rows and their `error`.
- **Secrets.** Set every variable in the Render dashboard; nothing sensitive belongs in the repository.

---

## Working on the code

- Read [`CLAUDE.md`](CLAUDE.md) first. It is the detailed project guide: patterns, shared services, every module's rules, and the hardening rules.
- New feature: `npm run generate <moduleName>`, then register the route in `src/app/routes/index.ts`.
- Style: arrow functions, double quotes, semicolons, trailing commas; `snake_case` columns, `camelCase` variables; interfaces start with `I`, type aliases with `T`.
- Rules that prevent real outages: never call `query()` inside a `transaction()` (pass `client`); never let a failed email become an unhandled rejection; check-then-insert needs a lock.
- A new kind of **notification** or **timeline event** is added to its list (`notification.types.ts`, `relation.interface.ts`); the database enum follows automatically.
- Type-check before you push: `npx tsc --noEmit`.

---

## More documentation

| File | What |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Full developer guide and module rules |
| [`docs/SNELSTART.md`](docs/SNELSTART.md) | SnelStart connection and mapping guide |
| `P413-SRS-001_Betonherstel_CRM.pdf` | The software requirements specification |
| `projects_explanation.md` | The project explained in plain Bengali |
