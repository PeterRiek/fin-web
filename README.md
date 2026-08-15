# fin-webapp

Next.js frontend for tracking shared finances (spaces, transactions, balances, persons).

## Features

- Shared **spaces** with members, transactions, and running balances
- Per-**person** view across spaces: transactions, balances, accounts
- Backend API access via a generated, typed client (`lib/api/schema.d.ts`)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — lint
- `npm run gen:api` — regenerate `lib/api/schema.d.ts` from `openapi.json`

## Docs

- `DESIGN.md` — route map and screen conventions
- `FRONTEND_GUIDE.md` — frontend architecture/guidelines

## Note

This frontend is vibecoded with Claude, with some small manual tweaks where AI wasn't doing my bidding. The goal was to test an AI-driven dev workflow for a real project, where i'd most of the time copy-paste anyway. Only the frontend was generated this way.
