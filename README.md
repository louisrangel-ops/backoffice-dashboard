# Wallet BackOffice Dashboard

[![CI](https://github.com/louisrangel-ops/backoffice-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/louisrangel-ops/backoffice-dashboard/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-18-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![Vite](https://img.shields.io/badge/Vite-6-646CFF)
![License](https://img.shields.io/badge/license-MIT-green)

A **React + TypeScript back-office dashboard** for the [fintech-wallet-api](https://github.com/louisrangel-ops/fintech-wallet-api) backend. It covers the full operator workflow: JWT authentication, multi-currency wallets, money operations (deposit, withdraw, transfer) and a live transaction history with a dependency-free SVG activity chart.

> Companion frontend to my payments-focused backend projects — together they demonstrate a complete fullstack flow: React SPA → REST API → PostgreSQL, with tests and CI on both sides.

## Features

- **JWT auth flow** — login/register against the wallet API (OAuth2 password flow), token persisted in `localStorage`, automatic sign-out on 401, protected routes with React Router.
- **Multi-currency wallets** — balance cards per currency, one-click wallet creation.
- **Money operations** — deposit, withdraw and transfer between wallets with inline validation and backend error surfacing (insufficient funds, currency mismatch...).
- **Transaction history** — typed table (deposit / withdrawal / transfer in / transfer out) with signed amounts, plus a zero-dependency SVG bar chart of recent activity.
- **Typed API client** — a single `fetch` wrapper with typed endpoints and an `ApiError` class; no axios, no generated code.
- **Tested & containerized** — 13 Vitest + Testing Library tests (API client, auth context, components), type-checked build in CI, multi-stage Docker image served by nginx with SPA fallback.

## Quickstart

Requires the [fintech-wallet-api](https://github.com/louisrangel-ops/fintech-wallet-api) running (default `http://localhost:8000`):

```bash
# 1. Start the backend (in its repo)
docker compose up --build

# 2. Start the dashboard
npm install
cp .env.example .env   # points at http://localhost:8000 by default
npm run dev            # http://localhost:5173
```

Register an account from the login screen, create a wallet, and start operating.

### Tests & build

```bash
npm test        # Vitest + Testing Library (mocked fetch, no backend needed)
npm run build   # type-check + production build
```

### Docker

```bash
docker build --build-arg VITE_API_URL=https://api.example.com -t backoffice-dashboard .
docker run -p 8080:80 backoffice-dashboard
```

## Project structure

```
src/
├── api/client.ts          # typed fetch wrapper + endpoint functions
├── auth/AuthContext.tsx   # token lifecycle: persist, validate, auto sign-out
├── components/
│   ├── WalletCard.tsx
│   ├── OperationForm.tsx      # deposit / withdraw / transfer
│   ├── TransactionsTable.tsx
│   └── ActivityChart.tsx      # dependency-free SVG chart
├── pages/
│   ├── LoginPage.tsx          # sign in / create account
│   └── DashboardPage.tsx
└── styles.css             # hand-written dark theme, no UI framework
```

Design decisions worth noting:

- **No UI framework, no state library** — plain React state + context is enough at this scale; it shows the fundamentals instead of hiding them.
- **The backend owns the money rules** — the UI validates format only and surfaces API errors (e.g. "Insufficient funds") verbatim, keeping a single source of truth.
- **Amounts stay as strings end-to-end** — the API serializes `Decimal` as strings and the UI never converts them to floats for display or transport.

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | Base URL of the wallet API |

## License

MIT © Luis Rangel
