<p align="center">
  <img src="public/images/caterpro-logo-refined.png" alt="CaterPro logo" width="120" />
</p>

<h1 align="center">CaterPro — Client</h1>

<p align="center">
  <strong>A premium catering marketplace experience for customers, catering managers and administrators.</strong><br/>
  Discover packages, request catering, track events, manage bookings and complete payments from one polished workspace.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5.3-442E13?style=for-the-badge&logo=nextdotjs&logoColor=F3AE58" alt="Next.js 16.5.3" />
  <img src="https://img.shields.io/badge/React-19.3.1-442E13?style=for-the-badge&logo=react&logoColor=F3AE58" alt="React 19.3.1" />
  <img src="https://img.shields.io/badge/TypeScript-5-442E13?style=for-the-badge&logo=typescript&logoColor=F3AE58" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3.3-442E13?style=for-the-badge&logo=tailwindcss&logoColor=F3AE58" alt="Tailwind CSS 4.3.3" />
  <img src="https://img.shields.io/badge/Better_Auth-1.7.31-442E13?style=for-the-badge" alt="Better Auth 1.7.31" />
</p>

<p align="center">
  <a href="https://cater-pro-client-tau.vercel.app"><img src="https://img.shields.io/badge/Live_Application-Open-F3AE58?style=for-the-badge&labelColor=442E13" alt="Open live application" /></a>
  <a href="https://github.com/Avijit35cse/CaterPro"><img src="https://img.shields.io/badge/Official_Documentation-Explore-DE6F6F?style=for-the-badge&labelColor=442E13" alt="Explore official documentation" /></a>
</p>

> **Project scope:** This README describes the Client implementation. Deployment dashboard settings, live provider behavior and production runtime configuration require independent verification.

---

## Project Navigation

| Destination | Link | What you will find |
|---|---|---|
| **Live Application** | [cater-pro-client-tau.vercel.app](https://cater-pro-client-tau.vercel.app) | The browser-based CaterPro experience |
| **Client Repository** | [Avijit35cse/CaterPro-Client](https://github.com/Avijit35cse/CaterPro-Client) | This Next.js frontend repository |
| **Server Repository** | [Avijit35cse/CaterPro-Server](https://github.com/Avijit35cse/CaterPro-Server) | Express, MongoDB, authentication, payments and AI API |
| **Live API** | [caterpro-server-6nlg.onrender.com](https://caterpro-server-6nlg.onrender.com) | Public backend origin used by the Client |
| **Official Documentation** | [Avijit35cse/CaterPro](https://github.com/Avijit35cse/CaterPro) | Project documentation and supporting references |

### 📚 Official Project Documentation

| 📚 Official Documentation | |
| :---: | --- |
| **[📖 Explore Official CaterPro Documentation →](https://github.com/Avijit35cse/CaterPro)** | Explore the official project overview, system architecture, database design, API documentation, authorization matrix, test plan, deployment guide, ADRs and supporting resources. |

---

## Overview

CaterPro is a full-stack catering marketplace that connects customers with approved catering businesses. This repository is the **Next.js App Router frontend**: it serves the public marketing and catalog pages, authenticates users through the CaterPro Server, renders role-specific dashboards, drives booking and payment flows, and embeds the floating CaterPro Assistant.

The Client never treats a browser redirect or query parameter as payment proof. Booking totals and payment outcomes are displayed from Server responses, and all privileged operations rely on Server-side authentication, role authorization and ownership scoping.

### Product Pillars

| Experience | Highlights |
|---|---|
| **Public discovery** | Home, About, Contact, package catalog, package detail, featured packages and published testimonials |
| **Customer workspace** | Bookings, wishlist, verified quotation PDF, full-payment checkout, payment history, reviews, notifications and profile |
| **Manager workspace** | Package and menu management, booking decisions, confirmed event calendar, event progress updates, payment records and business profile |
| **Admin workspace** | Platform metrics, user and manager oversight, catalog management, bookings, booking issues, testimonials and read-only transactions |
| **CaterPro Assistant** | Floating, server-grounded chat for package discovery and policy-aware answers |

---

## Client Architecture

```mermaid
flowchart LR
    U["Browser"] --> UI["Next.js App Router UI<br/>Public pages and role dashboards"]
    UI --> API["Next.js /api/* proxy<br/>same-origin cookies and auth"]
    API --> S["CaterPro Server<br/>Express + TypeScript"]
    UI -.->|"Server Components: catalog"| S
    S --> DB[("MongoDB")]
    S --> AUTH["Better Auth<br/>email/password and Google"]
    S --> PAY["Stripe Checkout<br/>Test Mode"]
    S --> AI["Gemini API"]
```

| Layer | Responsibility |
|---|---|
| `src/app/(public)` | Home, About, Contact, package catalog, package detail and public auth-adjacent pages |
| `src/app/(auth)` | Login and registration experiences |
| `src/app/dashboard` | Role-guarded Customer, Catering Manager and Admin workspaces |
| `src/components` | Brand, layout, dashboard, package, wishlist, contact, payment and UI components |
| `src/lib` | Typed API clients, domain DTOs, auth/session helpers, calendar utilities and shared state helpers |

### Request Flow

- **Browser requests** go to the Client origin under `/api/*`, then `next.config.ts` rewrites them to `API_PROXY_TARGET`. Keeping the proxy same-origin lets Better Auth cookies remain first-party.
- **Server Components** that need public catalog data call the Server origin directly through the configured proxy target, with a localhost fallback for local development.
- **Authenticated API calls** obtain a Better Auth JWT and send it as `Authorization: Bearer <token>`.
- **Route protection** is enforced by the dashboard shell in the UI and backed by Server authentication, role checks and ownership checks.

---

## User Roles

```mermaid
flowchart TD
    G["Guest"] -->|"Register or login"| C["Customer"]
    G -->|"Browse public pages"| P["Public Catalog and Contact"]
    C -->|"Request manager access"| R["Manager Access Request"]
    R -->|"Approved by Admin"| M["Catering Manager"]
    C -->|"Own bookings, wishlist, payments, reviews"| CW["Customer Workspace"]
    M -->|"Own packages, bookings, events, payment records"| MW["Manager Workspace"]
    A["Admin"] -->|"Platform-wide management"| AW["Admin Workspace"]
```

| Role | Access summary |
|---|---|
| **Guest** | Public home, About, Contact, package catalog, package details, AI assistant, login and registration |
| **Customer** | Overview, explore packages, own bookings, wishlist, quotation PDF for confirmed bookings, payment history, reviews, notifications and profile |
| **Catering Manager** | Overview, own packages and embedded menus, booking requests and decisions, confirmed events calendar, event progress, payment records and business profile |
| **Admin** | Overview, customers, managers, manager access requests, users, categories, packages, bookings, booking issues, testimonials, transactions and moderation |

The base routes `/dashboard/customer`, `/dashboard/manager` and `/dashboard/admin` redirect to the matching role overview. Unauthenticated users are sent to login; wrong-role users are sent to `/unauthorized`.

---

## Customer Booking Journey

```mermaid
flowchart TD
    A["Explore public packages"] --> B["Open package details"]
    B --> C["Submit booking request"]
    C --> D["Pending"]
    D -->|"Manager accepts"| E["Confirmed"]
    D -->|"Manager rejects"| F["Rejected"]
    D -->|"Customer cancels"| X["Cancelled"]
    E --> G["Not Started"]
    G --> H["Preparation"]
    H --> I["In Progress"]
    I --> J["Completed"]
    J --> K["Full payment eligible"]
    K --> L["Stripe Checkout<br/>Test Mode"]
    L --> M["Server verifies webhook"]
    M --> N["Paid"]
    J --> O["Customer review eligible"]
```

- The Server calculates and validates the booking total; the browser cannot override package price or total.
- Customers can cancel only `Pending` bookings and can report an issue from their own booking detail page.
- Full payment becomes eligible only when the booking is `Confirmed`, event progress is `Completed`, the payment outcome is `Awaiting Payment` and no verified payment exists.
- Reviews are private by default; only an explicit Admin publication makes a review a public testimonial.

---

## Verified Features

### Public Discovery and Contact

- Branded public home page with package discovery, published testimonials and the floating CaterPro Assistant.
- Package catalog with name search, category filter, price range, price sorting, pagination and clear-filters action.
- Package detail page with gallery, description, category, fixed price per person, minimum guest count, embedded menu items, optional informational item prices, additional information and manager business details.
- Corrects only the exact legacy business display name `CaterManger` to `CaterPro CaterManager`; no global replacement or database migration is performed.
- **Contact form** posts to `POST /api/v1/contact-messages` with client-side validation, loading/success/error states and Server-side rate limiting. Messages are stored for review; this page does not send email or expose an Admin inbox.
- Published testimonials load from the Server with loading, error, empty and success states; customer identities are never shown.

### Customer Workspace

- **Booking management:** create requests, view own bookings and booking details, cancel only `Pending` requests, view status/progress history and report a booking issue without mutating booking or payment state.
- **Wishlist:** save or remove packages from package details and manage them from `/dashboard/customer/wishlist`. Hidden or removed packages remain visible in the list as unavailable without package details.
- **Quotation PDF:** confirmed booking details provide an authenticated **Download quotation PDF** action backed by `GET /api/v1/bookings/:bookingId/quotation.pdf`. The document is a read-only quotation built from the stored booking snapshot; it does not introduce negotiation or approval workflows.
- **Payments:** request full payment after eligibility, redirect only to validated HTTPS Stripe Checkout URLs, poll Server state while payment confirmation is pending and display verified outcomes only after Server confirmation.
- **Reviews, notifications and profile:** submit one review per completed booking, read/update in-app notifications and edit supported profile fields.

### Catering Manager Workspace

- **Package management:** create, edit and delete own packages with embedded menu items, package images, availability status and additional information. Package deletion is blocked by the Server when historical bookings reference it.
- **Booking management:** review own booking requests, accept or reject only `Pending` bookings and view immutable pricing snapshots.
- **Event progress:** advance confirmed events through the allowed sequence `Not Started -> Preparation -> In Progress -> Completed`; the Client cannot skip steps or mutate booking status/payment outcomes directly.
- **Manager event calendar:** Month, Week and List views for upcoming `Confirmed` bookings assigned to the manager's packages, with progress filters, Previous/Today/Next navigation and UTC-consistent event-date handling. Date-range queries serialize as timezone-aware ISO 8601 values for the existing bookings API.
- **Payment oversight:** view own booking payment records in read-only mode. Managers cannot mark bookings or attempts as paid, cancel bookings or change pricing snapshots.

### Admin Workspace

- Platform overview metrics and charts.
- Customers and customer details; managers, manager details, activation toggles and manager-access request decisions.
- User role changes through Admin-only controls.
- Category create/update/delete with optional ImgBB image upload.
- Package oversight with image and embedded menu-item editing.
- Booking search, filters, pagination and detail views.
- Reported booking-issue tracking with `Open` / `Resolved` status history and append-only internal handling notes.
- Review moderation and explicit testimonial publish/unpublish actions.
- Read-only transaction monitoring with attempt filters, details and Admin-authorized customer identity where available.

### AI Assistant

- Floating CaterPro Assistant chat available on public pages.
- Optional event type, guest count, budget and food preferences.
- Calls the Server AI endpoint and displays grounded package references, loading/error states and empty-catalog notices.
- Error messages are excluded from the conversation history sent back to the Server; API keys remain Server-side only.

### Payments and Stripe Test Mode

- Stripe Checkout is integrated for **Test Mode** card payments in BDT; the Client never exposes Stripe secrets.
- Success/cancel return URLs are indicators only. The Client never marks a booking or payment as paid from the URL or query string.
- The UI displays payment attempt status, amount, identifiers, verification metadata and outcome history where returned by the Server.
- Historical SSLCommerz records remain readable; no active SSLCommerz checkout or verification flow is implemented.
- Refunds, disputes, manual payment settlement, late-capture reconciliation and Admin manual-review workflows are not available in this Client.

---

## Technology Stack

Actual dependencies from `package.json`:

| Area | Packages |
|---|---|
| Framework | `next` `16.5.3` (App Router), `react` `19.3.1`, `react-dom` `19.3.1` |
| Language | TypeScript `^5` with strict checking via `tsconfig.json` |
| Styling | `tailwindcss` `4.3.3`, `@tailwindcss/turbopack` `4.3.3` |
| Animation | `motion` `^15.0.3` (`motion/react`) with reduced-motion support |
| Authentication client | `better-auth` `^1.7.31` |
| Tooling | `eslint` `^10`, `eslint-config-next` `16.5.3`, Node's built-in test runner |

No third-party UI component library is listed. Components and styles are implemented in this repository with Tailwind CSS and custom CSS animations.

---

## Installation and Development

### Prerequisites

- A current Node.js LTS release compatible with Next.js 16 and npm.
- A running [CaterPro Server](https://github.com/Avijit35cse/CaterPro-Server) with a reachable MongoDB instance for authenticated and live-data flows.

### Local Setup

```bash
git clone https://github.com/Avijit35cse/CaterPro-Client.git
cd CaterPro-Client
npm install
```

Create a local environment file from the template:

```bash
cp .env.example .env.local
```

Then start the development server:

```bash
npm run dev
```

Open the local URL printed by Next.js. For authenticated flows, make sure the Client proxy target and the Server's `CLIENT_URL` / `BETTER_AUTH_URL` values align.

### Environment Variables

Only these two variables are referenced by the Client implementation. Do not place private keys in `NEXT_PUBLIC_*` variables.

| Variable | Exposure | Local placeholder | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Browser-visible | `http://localhost:3000` | Public Client origin used as the base for same-origin `/api/*` requests |
| `API_PROXY_TARGET` | Server-only Next.js config/Server Components | `http://localhost:5000` | Bare HTTP(S) origin of the CaterPro Express Server |

Example `.env.local` with safe local placeholders:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
API_PROXY_TARGET=http://localhost:5000
```

`API_PROXY_TARGET` must be a bare HTTP(S) origin with no path, query, hash or embedded credentials. Do not prefix it with `NEXT_PUBLIC_`. Never commit real `.env` files or credentials.

### Available Scripts

| Command | Script | Purpose |
|---|---|---|
| `npm run dev` | `next dev` | Start the Next.js development server |
| `npm run build` | `next build` | Create a production build |
| `npm run start` | `next start` | Serve the production build |
| `npm run lint` | `eslint` | Run ESLint |
| `npm test` | Node test runner on configured `tests/*.test.mjs` | Run focused auth/profile, testimonial, dashboard-route, payment-flow and feature utility tests |
| `npx tsc --noEmit` | TypeScript compiler | Type-check without emitting files |

Component and browser E2E suites are not configured in this repository.

---

## Backend Integration

The Client expects a reachable Server providing:

- Better Auth routes at `/api/auth/*`, including optional Google OAuth and the JWT token endpoint.
- Application API at `/api/v1/*`: catalog, identity, bookings, payments, wishlist, reviews, notifications, contact, AI and role dashboards.
- Health endpoint at `/api/health`.
- MongoDB-backed persistence and all required Server environment variables configured as described in the [Server README](https://github.com/Avijit35cse/CaterPro-Server#readme).

### Integration Rules

- Keep `NEXT_PUBLIC_API_URL` set to the public **Client** origin, not the Server origin.
- Set `API_PROXY_TARGET` to the public **Server** origin.
- The Server's `CLIENT_URL` must equal the public Client origin so Better Auth cookies/callbacks, CORS and Stripe return URLs align.
- The Server's `BETTER_AUTH_URL` and Stripe webhook endpoint must point to the public Server origin; do not route Stripe webhooks through the Client proxy.
- The browser uses `/api/*` on the Client origin; Next.js rewrites that path to the configured Server origin.

---

## Deployment Information

| Service | Configured endpoint | Notes |
|---|---|---|
| Client | [https://cater-pro-client-tau.vercel.app](https://cater-pro-client-tau.vercel.app) | Browser-facing Next.js deployment |
| Server | [https://caterpro-server-6nlg.onrender.com](https://caterpro-server-6nlg.onrender.com) | Express API and webhook origin |

### Client Deployment Configuration

Set these variables in the Vercel project environment:

| Variable | Example / expected value | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://cater-pro-client-tau.vercel.app` | Public Client origin, not the Server origin |
| `API_PROXY_TARGET` | `https://caterpro-server-6nlg.onrender.com` | Bare public Server origin used by the `/api/*` rewrite and Server Components |

### Expected URL Relationships

- `NEXT_PUBLIC_API_URL` (Client) = `CLIENT_URL` (Server) = public Client origin.
- `API_PROXY_TARGET` (Client) = `BETTER_AUTH_URL` (Server) = public Server origin.
- Stripe webhook target is the Server origin: `POST https://caterpro-server-6nlg.onrender.com/api/v1/webhooks/stripe`.
- Production dashboard settings and live provider behavior are not verified by this README and must be checked in Vercel/Render, Better Auth, Stripe and AI provider dashboards before relying on a deployment claim.

---

## Documentation and Related Repositories

### 📚 Official Project Documentation

| 📚 Official Documentation | |
| :---: | --- |
| **[📖 Explore Official CaterPro Documentation →](https://github.com/Avijit35cse/CaterPro)** | Project overview, system architecture, database design, API documentation, authorization matrix, test plan, deployment guide, ADRs and supporting resources. |

| Repository | Purpose |
|---|---|
| [CaterPro-Client](https://github.com/Avijit35cse/CaterPro-Client) | This Next.js frontend and role-based user experience |
| [CaterPro-Server](https://github.com/Avijit35cse/CaterPro-Server) | Express + TypeScript + MongoDB backend API |
| [CaterPro Documentation](https://github.com/Avijit35cse/CaterPro) | Central project documentation and supporting references |

<p align="center">
  <strong>CaterPro</strong> — clearer catering decisions, from discovery to celebration.
</p>
