# IntelliCart frontend

Next.js 16 (App Router), React 19, Tailwind CSS v4. The visual language is
documented in [DESIGN.md](./DESIGN.md).

```bash
cp .env.example .env.local   # points at the local API on :8000
npm install
npm run dev
```

## How it talks to the API

- Pages are server components and mutations are server actions; the browser
  never calls the API directly. `lib/config.ts` picks the base URL: the Vercel
  service binding (`INTELLICART_BACKEND_URL`) in production, otherwise
  `NEXT_PUBLIC_API_URL`.
- The session is an httpOnly `ic_token` cookie holding the API's JWT
  (`lib/session.ts`).
- `app/api/[...path]` proxies browser-facing backend routes (Google OAuth,
  Stripe webhooks) on the same origin.

## Stripe

Set `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to enable card payments at checkout;
without it, checkout offers cash on delivery only.

## Layout

| Path | What lives there |
| --- | --- |
| `app/` | Routes, server actions (`app/actions`), API proxy |
| `components/ui` | Design-system primitives |
| `components/reactbits` | Vendored [ReactBits](https://reactbits.dev) components |
| `services/` | Typed API clients (server only) |
| `lib/` | Config, session, types, formatting |
