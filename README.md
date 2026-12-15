# Langos AI — Web Frontend (`LangoAiWeb`)

[![License](https://img.shields.io/badge/License-Source%20Available%20(Non--Commercial)-orange.svg)](./LICENSE)
[![Commercial License](https://img.shields.io/badge/Production%20Rights-Commercial%20License%20Required-red.svg)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)

Frontend web application and Progressive Web App (PWA) for **Langos AI** — an interactive AI language tutor platform.

Pairs with the backend repository: **[LangoAiBackend](https://github.com/ihazratummar/LangoAiBackend)**.

> [!IMPORTANT]
> **Copyright & Commercial Licensing Notice**
>
> Copyright © 2025–2026 **Hazrat Ummar Shaikh**. All Rights Reserved.
>
> - **Personal / Educational / Non-Commercial Use:** Permitted **only with visible credit** to **Hazrat Ummar Shaikh** (https://github.com/ihazratummar).
> - **Production / Commercial Use:** Requires purchasing a commercial/production license from the author. See [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).

---

## Tech Stack

- **Framework:** Next.js `16.0.8` (App Router, `standalone` output) & React `19.2`
- **Styling & UI:** Tailwind CSS v4, Framer Motion, Lucide Icons, Sonner toasts
- **Authentication:** Clerk (`@clerk/nextjs`)
- **Payments UI:** Razorpay Checkout (`checkout.razorpay.com`) & PayPal (`@paypal/react-paypal-js`)
- **Audio / Recording:** `react-media-recorder`
- **Monitoring & Analytics (Optional):** Sentry (`@sentry/nextjs`), PostHog (`posthog-js`), Google Analytics, Google AdSense

---

## Routes Overview

- **Marketing & Legal:** `/` (Landing), `/pricing`, `/roadmap`, `/faq`, `/contact`, `/legal/[slug]`
- **Auth & Onboarding:** `/sign-in`, `/sign-up`, `/onboarding`
- **Learning Dashboard (Protected):**
  - `/dashboard` — Learning map, quick-start lessons, daily claims, referral squad
  - `/chat` — AI Tutor (`LEARN`, `PRACTICE`, `CHAT` modes + voice input/output)
  - `/lessons` — Generated & saved lessons
  - `/vocabulary` — Vocabulary bank & SRS flashcard review session
  - `/alphabet` — Interactive script & pronunciation explorer
  - `/leaderboard`, `/profile`, `/settings/*`
- **Next.js API Routes:** `/api/contact` and `/api/feedback` (forward submissions to configured Discord webhooks)

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example file and fill in your credentials:

```bash
cp .env.example .env.local
```

Key variables in `.env.local` (see [`.env.example`](./.env.example) for the complete documented list):

| Variable | Required | Description |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_APP_URL` | Yes | Public frontend URL (`http://localhost:3000` in dev) |
| `NEXT_PUBLIC_API_URL` | Yes | Backend API URL (`http://localhost:5001` in dev) |
| `NEXT_PUBLIC_API_KEY` | Yes | Shared key matching `API_SECRET_KEY` on the backend |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Yes | Clerk publishable key |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Optional | Razorpay public key for INR checkout |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | Optional | PayPal client ID for USD subscriptions |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Optional | Support email displayed on Contact & Legal pages |
| `DISCORD_CONTACT_WEBHOOK_URL` | Optional | Server-side webhook for `/api/contact` |
| `DISCORD_FEEDBACK_WEBHOOK_URL` | Optional | Server-side webhook for `/api/feedback` |
| `NEXT_PUBLIC_POSTHOG_KEY` | Optional | PostHog analytics project key |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional | Sentry DSN for client/edge/server error tracking |

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Make sure the backend server is running on `NEXT_PUBLIC_API_URL`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (`output: "standalone"`) |
| `npm start` | Start production Next.js server |
| `npm run lint` | Run ESLint |

---

## Attribution & License

Any developer using, studying, or adapting this code for non-commercial or educational purposes **must** retain all copyright headers, [`LICENSE`](./LICENSE), and [`NOTICE`](./NOTICE), and include visible attribution:

> Built with **Langos AI** by **Hazrat Ummar Shaikh** (https://github.com/ihazratummar)

Production deployment or commercial usage requires purchasing rights from **Hazrat Ummar Shaikh** ([github.com/ihazratummar](https://github.com/ihazratummar)).
