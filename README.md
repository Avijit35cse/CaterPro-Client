# CaterPro — Client

CaterPro is a catering marketplace that connects customers with approved catering businesses. This repository contains the Next.js App Router frontend for CaterPro, providing public package discovery, authentication, role-based dashboards, booking management, payment flows, and the floating CaterPro Assistant chat interface.

> **Documentation scope:** This README describes the repository implementation. Production runtime behavior and hosting-provider settings (Vercel/Render dashboards, authentication, payments, AI responses) have not been verified by this document and must be verified independently. Features that depend on unconfirmed business rules are listed separately under [Pending business-rule features](#pending-business-rule-features).

## Production URLs

- **Client:** https://cater-pro-client-tau.vercel.app
- **Server:** https://caterpro-server-6nlg.onrender.com

These are the configured production endpoints referenced by the project. Deployment dashboard settings and runtime behavior require independent verification (see [Deployment configuration](#deployment-configuration-requires-dashboard-verification)).

## Technology stack actually present in `package.json`

| Area | Package(s) |
|---|---|
| Framework | `next` 16.5.3 (App Router), `react` 19.3.1, `react-dom` 19.3.1 |
| Language | TypeScript 5 (`typescript`), with `strict` mode enabled in `tsconfig.json` |
| Styling | Tailwind CSS 4.3.3 (`tailwindcss`), `@tailwindcss/turbopack` 4.3.3 |
| Animation | `motion` ^15.0.3 (`motion/react`, with reduced-motion support in animated stat transitions) |
| Authentication client | Better Auth `better-auth` ^1.7.31 |
| Lint tooling | ESLint ^10, `eslint-config-next` 16.5.3, TypeScript ESLint support via the Next.js ESLint config |

Notes:

- No third-party UI component library (for example HeroUI, DaisyUI, or ShadCN) is listed in `package.json`. UI components and styles are implemented in this repository with Tailwind CSS and custom CSS animations.
- `motion` ^15.0.3 (`motion/react`) is included for animated stat reveal transitions and respects the user's reduced-motion preference.
- The repository includes a lightweight Node test script (`npm test`) covering auth/profile state, testimonial presentation, dashboard route constants, and Stripe payment-return/checkout-URL behavior. Component and browser E2E suites are not configured.

## User roles

| Role | Access |
|---|---|
| **Guest** | Public home, About, Contact, package catalog, package detail, AI assistant, login, and register pages. |
| **Customer** | Customer dashboard: overview, explore packages, own bookings and booking details, payment history, reviews, in-app notifications, and profile. |
| **Catering Manager** | Manager dashboard: overview, own packages and embedded menus, booking requests and decisions, confirmed events and event progress, payment records, and business profile. Manager access is approved by an Admin. |
| **Admin** | Admin dashboard: platform overview, customers, managers and manager-access requests, users, categories, packages, bookings, and transactions. |

Role checks are enforced in the UI by the dashboard shell, which sends unauthenticated users to login and wrong-role users to `/unauthorized`, and are backed by Server-side authentication, role authorization, and ownership scoping. Client-side guards are not a substitute for Server authorization. The base routes `/dashboard/customer`, `/dashboard/manager`, and `/dashboard/admin` redirect to the matching role dashboard overview.

## Features

### Authentication

- Email/password login and registration using Better Auth.
- Google social sign-in/sign-up option when the Server has Google OAuth credentials configured.
- Authenticated sessions drive role-aware routing and dashboard access.
- Safe post-login redirect handling through `src/lib/auth-redirect.ts` (rejects off-site, protocol-relative, backslash, and control-character `next` targets).
- Sign-out through Better Auth; profile/role state is keyed to the active session user to avoid stale role data.
- Authenticated API calls obtain a Better Auth JWT and send it as a Bearer token to the Express Server.

### Package browsing

- `/packages` lists available packages from the live Server catalog with:
  - package name search,
  - category filter,
  - minimum/maximum price filter,
  - price sorting (low to high, high to low),
  - pagination,
  - total package count display,
  - clear-filters action.
- `/packages/[id]` displays package name, description, images, category, fixed price per person, minimum guest count, complete embedded menu items (name, description, food category, optional image, optional informational item price), additional information, manager business information, and the “Book This Package” booking form.
- Local package image overrides are implemented in `src/lib/package-images.ts`: known legacy package image URLs for 12 catalog packages resolve to local WebP assets under `public/images/`. Overrides apply only while a package still has its known legacy URL, so a later Manager/Admin image update takes effect; database records are not rewritten by this Client mapping.
- Menu-item prices are **informational only** and are never summed into the fixed package price. Booking totals are calculated by the Server from the package price snapshot and guest count.

### Booking workflow

- Customers submit booking requests with event details, event date, location, guest count, and special requirements.
- Booking totals are calculated and validated Server-side; the frontend cannot supply or override the total.
- Customers can view their own bookings and booking details, cancel only `Pending` requests, track booking status and event progress history, and report a booking issue from their own booking detail page with a free-text description. Reporting does not change booking or payment state.
- Catering Managers can accept or reject `Pending` booking requests for their own packages and advance confirmed events through the allowed progress sequence. Managers cannot change per-booking prices or mark payments as Paid.
- Full payment becomes available to the Customer only after the booking is `Confirmed` and Event Progress is `Completed`.
- Completed bookings can receive one Customer review.

### Dashboards

- **Customer dashboard:** summary metrics, recent bookings, explore packages, bookings, booking details, payment attempts/history, reviews, notifications, and profile (name, contact number, address, profile image URL).
- **Catering Manager dashboard:** summary metrics, own packages (CRUD with embedded menu items), bookings, events, payments overview/detail, and personal/business profile. Package deletion is blocked by the Server when historical bookings exist.
- **Admin dashboard:** platform metrics, manager booking totals, charts, popular packages, customers and customer details, managers and manager details, user role management, manager-access request decisions, manager activation toggles, category CRUD with optional ImgBB image upload, package oversight with image and embedded menu-item editing, booking search/filter/pagination and details, reported booking-issue tracking (`Open` / `Resolved`) with append-only status history and internal handling notes, review moderation with explicit testimonial publish/unpublish, and read-only transaction monitoring with filters, details, and Admin-authorized customer identity when available.

### Payment features (frontend)

- Stripe Checkout payment initiation is triggered from the Customer booking detail page only when the booking is eligible.
- The Client requests a payment attempt from the Server, validates that the returned URL is an HTTPS Stripe-hosted URL, and redirects the Customer to Stripe Checkout.
- Stripe returns the Customer to the booking detail page with a success or cancel indicator; the Server validates return URLs before creating a Pending attempt (HTTPS required in production/non-local origins; localhost HTTP allowed only for non-production Stripe Test Mode). The Client refreshes backend booking/payment state and never marks a payment or booking as paid from the return URL or query parameters.
- While a paid webhook is still pending, the booking detail shows a safe Pending confirmation state and polls backend state; only the Server-verified payment outcome produces a Paid success message.
- The UI displays payment attempts, statuses (`Pending`, `Paid`, `Failed`, `Refunded` as supported display values), amounts, identifiers, verification metadata, and payment outcome history.
- Historical SSLCommerz payment attempts remain readable in Customer/Manager/Admin history; no SSLCommerz checkout or verification flow is active.
- The frontend never marks a payment or booking as paid; payment status comes from Server-side webhook verification.
- Customer, Manager, and Admin transaction views are read-only. Admin transaction list/detail views display customer name/email when supplied by the Admin payment-attempt DTO. No refund, dispute, manual settlement, or payment-status override action is available in this Client.

### AI features

- Floating **CaterPro Assistant** chat on public pages.
- Customers/guests can optionally provide event type, guest count, budget, and food preferences along with chat messages.
- The assistant calls the Server AI endpoint (`/api/v1/ai/chat`); Gemini API keys remain Server-side only.
- Displays loading state, error messages, empty-catalog notice, and grounded package references returned by the Server.
- Error messages are excluded from the chat history sent to the Server.

### Reviews and notifications

- Customers can submit one rating/review per completed booking; reviews remain private by default and are not automatically public testimonials.
- Admins can review existing customer reviews, explicitly publish a review as a homepage testimonial, or unpublish it. Published testimonials use anonymous `CaterPro Customer` attribution and show only the approved rating, optional text, anonymous attribution, and publication date; no customer names, contact details, internal IDs, package links, or hidden package information are shown.
- The homepage dynamically loads published testimonials with loading, empty, success, and error states; it never fabricates testimonials.
- In-app notifications for Customers include booking lifecycle and successful-payment notifications, with read/unread handling.
- Toast notifications provide success/error feedback for operations throughout the dashboard.

## Implemented vs pending business-rule features

### Implemented in this repository (code present; runtime not verified here)

- Better Auth email/password and Google sign-in integration, session handling, and role-aware routing.
- Public catalog browsing, backend-driven search/filter/sort/pagination, package details, and booking request submission.
- Customer, Catering Manager, and Admin dashboards, profiles, bookings, payments views, reviews, notifications, categories, manager approval/role controls, and read-only transaction monitoring.
- Admin category image upload through the Server ImgBB endpoint.
- Admin package editing for package images and embedded menu items, plus Manager/Admin package image previews and local package image overrides for known legacy URLs.
- Admin Open/Resolved booking-issue tracking with append-only status history and internal handling notes; issue state does not change booking or payment records.
- Informational menu-item pricing display and explicit clearing of supported optional profile/category/package fields.
- Floating AI assistant chat interface with event-detail inputs, loading/error states, and package references.
- Custom Next.js App Router error boundary (`src/app/error.tsx`) with retry/reset and return-home actions.
- Motion-based animated stat transitions that respect reduced-motion preferences.

### Package availability and visibility

- Manager-controlled `availabilityStatus`: `Available` or `Unavailable`; legacy packages without the field default to `Available`.
- Admin-controlled `visibility`: `Visible` or `Hidden`; legacy packages without the field default to `Visible`.
- Managers can update availability only for their own packages; Admins control visibility. Hidden packages are excluded from public catalog queries and new booking requests. Visible but Unavailable packages remain listed with an Unavailable badge, while new booking requests are rejected. Existing bookings and price snapshots remain unchanged.

### Pending business-rule features (not implemented as confirmed policy)

These areas are intentionally not implemented because the project business rules mark the underlying decisions as pending. Do not assume they are available:

- **Booking-issue resolution actions beyond `Open`/`Resolved` tracking and internal handling notes** (categories, scoring, automated detection/action, booking cancellation/rejection exceptions, account penalties, and escalation/SLA rules). Customers may report a free-text issue for their own booking, and Admins may list/filter reports, track each issue as `Open` or `Resolved` with append-only status history, and append internal handling notes without changing booking or payment records.
- **Refund workflows** (eligibility, initiation, approval, processing, and authority). Automatic refunds are not implemented.
- **Dispute workflows, late/second captured payment reconciliation, and Admin manual-review case UI.** The Server handles signed Stripe `checkout.session.expired` and `checkout.session.async_payment_failed` events and pending-session reconciliation; the Client does not expose an Admin manual-review, dispute, or late-capture UI. The Client supports Stripe Checkout initiation and displays backend-verified outcomes; settlement is confirmed by the Server from signed Stripe webhooks. Disputes and late/second captured payment handling require separately approved rules and are not implemented.
- **Quotation/negotiation workflows** (the confirmed model uses fixed-price packages with no quotation, negotiation, advance, or partial payment workflow).
- **Review editing/deletion and non-publication moderation states** (reviews are private by default and published only through explicit Admin publication; no Pending/Rejected/Approved review workflow, rating aggregation, or ranking is defined).
- **Full manager deactivation/session effect policy** beyond Server access checks; confirm approved behavior before relying on it.

Known current UI limitations (not business-rule decisions): social profile links are currently coming-soon placeholders rather than configured external links; the page provides direct email, phone, and WhatsApp contact links instead.

## Architecture and repository responsibilities

This repository is responsible for the browser and Server-Component presentation layer. It does not contain the Express API, MongoDB, payment-provider credentials, or AI provider keys.

```text
src/
  app/
    (public)/          Home, About, Contact, packages, package details
    (auth)/            Login and register pages
    dashboard/
      customer/        Customer workspace routes
      manager/         Catering Manager workspace routes
      admin/           Admin workspace routes
    layout.tsx, error.tsx, not-found.tsx
  components/
    auth/              Auth provider, login/register forms, Google button
    dashboard/         Dashboard shell, tables, dialogs, editors, profile form
    layout/            Header, footer, assistant, brand mark
    packages/          Package cards, filters, booking request form
    ui/                Icons, form fields, toast provider, shared states
  lib/
    api-client.ts      Authenticated fetch wrapper and error handling
    auth-client.ts     Better Auth client and JWT/profile helpers
    catalog-client.ts  Public catalog requests (browser and Server Components)
    customer-client.ts Customer API calls
    manager-client.ts  Manager API calls
    admin-client.ts    Admin API calls
    contact-info.ts    Shared public contact details and links
    domain-types.ts    Shared client-side DTO types
    package-images.ts  Legacy package image URL to local WebP override map
    dashboard-nav.ts   Role-specific navigation configuration
    use-api-resource.ts Resource loading hook
```

Key integration points:

- **Browser requests** go to the Client origin under `/api/*`; `next.config.ts` rewrites `/api/:path*` to the configured Server origin so Better Auth cookies remain first-party.
- **Server Components** that load public catalog data fetch the Server API directly using the server-only proxy target (falling back to the public API origin if no server target is configured).
- **Authentication endpoints** are served by the Express Server under `/api/auth/*`; application identity/role data is loaded from `/api/v1/me`.
- **Domain endpoints** are under `/api/v1/*` (catalog, bookings, payments, notifications, reviews, AI, customer/manager/admin resources).

## Local installation and development

Prerequisite: a current Node.js LTS release compatible with Next.js 16 (the repository does not pin an `engines` field) and npm. A running CaterPro Server and reachable MongoDB instance are required for live data and authentication.

```bash
npm install
```

Create a local environment file from `.env.example` (for example `.env.local`) and provide the variable names below. Never commit `.env` files or secrets; only `.env.example` is tracked.

```bash
npm run dev
```

Open the local URL printed by Next.js. To exercise authenticated flows, the Server must be running with compatible `CLIENT_URL` / `BETTER_AUTH_URL` settings and the Client must point its proxy target at that Server.

### Scripts (from `package.json`)

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server (`next dev`). |
| `npm run build` | Create a production build (`next build`). |
| `npm run start` | Serve the production build (`next start`). |
| `npm run lint` | Run ESLint (`eslint`). |
| `npm test` | Run lightweight Node tests for auth/profile state, testimonials, dashboard routes, and Stripe payment return/redirect helpers. |
| `npx tsc --noEmit` | Optional TypeScript verification (no build output). |

## Environment variables (names and purposes only)

Only two environment variables are referenced by the Client source code. No values or secrets are listed here.

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Browser-visible (public) | Public origin of this Client deployment. Browser auth and domain API clients use it as the base for same-origin `/api/*` requests, which Next.js rewrites to the Server. This is public configuration, never a secret; never place private keys in `NEXT_PUBLIC_*` variables. |
| `API_PROXY_TARGET` | Server-only (Next.js config and Server Components) | HTTP(S) origin of the CaterPro Express Server. Used by `next.config.ts` to rewrite `/api/:path*` and by Server Components for direct catalog requests. Must contain only the Server origin (no path, query, hash, or credentials). Do not prefix with `NEXT_PUBLIC_`. |

`.env.example` documents local-development placeholder values for these names; replace them for your environment. Do not commit real `.env` files.

## Backend connection requirements

The Client requires a reachable CaterPro Server that provides:

- Better Auth routes at `/api/auth/*` (email/password, optional Google OAuth, JWT token endpoint).
- Application API at `/api/v1/*` (catalog, identity, bookings, payments, reviews, notifications, AI, dashboards).
- Health endpoint at `/api/health`.
- A MongoDB-backed Server deployment with all required Server environment variables configured (see the Server README).

Important connection rules:

- Browser requests stay same-origin under the Client `/api/*` path and are proxied to the Server; keep `NEXT_PUBLIC_API_URL` set to the public Client origin, not the Server origin.
- Server-side public catalog requests use `API_PROXY_TARGET`; if it is omitted in a hosted environment, the default points at localhost and server-rendered catalog data will fail to load.
- The Server's `CLIENT_URL` must match the public Client origin so Better Auth cookies/callbacks, CORS, and Stripe success/cancel return URLs align with the deployed Client. Production requires an HTTPS `CLIENT_URL`.
- The Server's `BETTER_AUTH_URL` and Stripe webhook endpoint (`POST /api/v1/webhooks/stripe`) must use the public Server origin; do not route Stripe webhooks through the Client proxy.

## Deployment configuration (requires dashboard verification)

The following deployment settings are documented as requirements only. They have **not** been verified in Vercel or Render dashboards as part of this README update and must be checked there.

### Client (Vercel) environment variables

| Variable | Required | Purpose / relationship |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Must be the public Client origin (the Vercel deployment origin), not the Server origin. Browser requests target this origin under `/api/*` for the Next.js proxy. |
| `API_PROXY_TARGET` | Yes | Must be the public Server origin (the Render deployment origin). Used by the Next.js `/api/*` rewrite and by Server Components for catalog fetches. Must be a bare HTTP(S) origin without credentials, path, query, or hash. |

### Server (Render) environment variables

Verify all of these in the Render dashboard (names and purposes; no values recorded here):

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | Optional | HTTP listening port; Server defaults to 5000 when omitted. |
| `MONGODB_URI` | Yes | MongoDB connection string; the Server uses database name `CaterPro`. Use a replica-set-capable deployment for payment transactions. |
| `NODE_ENV` | Optional | Read by `src/config/env.ts`; defaults to `development`. Production disables HTTP localhost Stripe return URLs. |
| `BETTER_AUTH_SECRET` | Yes | Random secret of at least 32 characters for Better Auth. |
| `BETTER_AUTH_URL` | Yes | Public Server origin; used as Better Auth/JWT issuer and audience and direct JWKS origin. |
| `CLIENT_URL` | Yes | Public Client origin; used for Better Auth `baseURL`/trusted origin, CORS, and payment redirect URLs. |
| `GOOGLE_CLIENT_ID` | Optional | Enables Google OAuth when present with the secret. |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret. |
| `STRIPE_SECRET_KEY` | Optional (required for payments) | Stripe Test Mode server-side secret key only (`sk_test_...`/`rk_test_...`). Live key prefixes are rejected during this phase; never expose to the Client or commit. |
| `STRIPE_WEBHOOK_SECRET` | Optional (required for webhooks) | Stripe webhook signing secret for `POST /api/v1/webhooks/stripe`; verify against the deployed endpoint in Stripe Dashboard. |
| `GEMINI_API_KEY` | Optional | Gemini API key for CaterPro Assistant; server-side only. |
| `IMGBB_API_KEY` | Required for category image uploads | ImgBB API key used by the Admin category image upload endpoint; server-side only. Upload returns a configuration error when absent. |

### Expected URL relationships

- `NEXT_PUBLIC_API_URL` (Client) = `CLIENT_URL` (Server) = the public **Client** origin served by Vercel.
- `API_PROXY_TARGET` (Client) = `BETTER_AUTH_URL` (Server) = the public **Server** origin served by Render.
- Stripe webhook target is the public **Server** origin: `POST https://caterpro-server-6nlg.onrender.com/api/v1/webhooks/stripe` (documented deployment target, not verified in dashboards here). The matching signing secret must be set as `STRIPE_WEBHOOK_SECRET` on Render.
- `NEXT_PUBLIC_API_URL` must not be set to the Server origin, and `API_PROXY_TARGET` must not be prefixed with `NEXT_PUBLIC_`.
- No Stripe secret key or webhook secret belongs in the Client repository or any `NEXT_PUBLIC_*` variable.

**Verification status:** configuration items above require confirmation in the Vercel and Render dashboards before claiming a working deployment. This repository documentation does not assert that those settings are currently correct or that production flows have been tested.

## Related repository

- **Server:** Express + TypeScript + MongoDB API, Better Auth/JWT verification, Stripe Checkout integration, Gemini AI grounding, ImgBB upload handling, rate limits, and business-rule validation. See the Server repository README for API modules, Server environment variables, and operational notes.
