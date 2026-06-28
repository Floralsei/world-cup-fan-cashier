# World Cup Fan Cashier

World Cup Fan Cashier is a TxODDS World Cup Hackathon demo for non-technical fan creators, watch-party hosts, small merchants, and community operators who need match-linked payment pages.

The app lets a seller pick a World Cup match, create a paid item, enable USDC / USDT / Alipay payment rails, share a buyer checkout page, manually verify payment, and issue receipts from a seller board.

This is a **fan experience / commerce workflow**, not a betting or wagering product.

## Live Demo

- Public MVP: https://floralsei.github.io/world-cup-fan-cashier/
- Static GitHub Pages source: `static-demo/index.html`

## Why This Fits TxODDS

TxODDS / TxLINE provides World Cup data that can make fan commerce time-aware:

- match selection and match status shape the payment page;
- checkout can close at kickoff or full time;
- receipts are tied to a specific fixture;
- sellers can segment paid orders by match;
- the app can run in seed mode so judges can review it without wallets, accounts, or private tokens.

## Current Demo

The current build includes:

- match-linked payment link creator;
- seeded World Cup match feed;
- USDC, USDT, and Alipay rail toggles;
- buyer checkout preview;
- seller dashboard with paid/waiting orders;
- manual payment verification flow;
- server-side `/api/matches` route with seed fallback and TxLINE live-data support.

## TxLINE Data Mode

TxLINE's World Cup free tier requires a Solana wallet subscription registration, a guest JWT, and API token activation. Because hackathon judges should be able to test without creating wallets, the app keeps a public seed mode by default.

When live credentials are available, set them server-side:

```bash
TXLINE_GUEST_JWT=your_guest_jwt
TXLINE_API_TOKEN=your_activated_api_token
TXLINE_BASE_URL=https://txline.txodds.com
```

The route calls:

- `GET /api/fixtures/snapshot` for match fixtures;
- `GET /api/scores/snapshot/{fixtureId}` to enrich fixtures with live score snapshots when available.

Both calls send `Authorization: Bearer ${TXLINE_GUEST_JWT}` and `X-Api-Token: ${TXLINE_API_TOKEN}` from the server only. If either credential is missing, or if TxLINE returns an auth/access error, the route returns seed data so the demo remains testable without exposing private credentials.

## Run Locally

```bash
npm ci
npm run dev
```

Open the printed local URL. In this workspace the dev server is running at:

```text
http://localhost:3020
```

## Build

```bash
npm run build
```

## Demo Script

1. Select a match from the match strip.
2. Edit the offer name and price.
3. Toggle USDC, USDT, and Alipay rails.
4. Use a simulated checkout button to create a waiting order.
5. Mark the order paid in the seller board.
6. Show the rail mix and paid revenue updating.

## Submission Positioning

One-sentence pitch:

> World Cup Fan Cashier turns TxODDS match data into simple payment pages for fan passes, watch-party tickets, tips, content access, and merch deposits, with USDC, USDT, and Alipay-friendly rails.

Suggested track:

- Fan experiences

Public repo contents to highlight:

- `app/page.tsx`: runnable demo experience;
- `app/api/matches/route.ts`: TxLINE token-ready data gateway;
- `.env.example`: server-side TxLINE credential placeholders;
- `README.md`: setup, demo path, and judging notes.

## Safety Boundaries

- No private keys, seed phrases, wallet screenshots, or API tokens are committed.
- No real payments are processed by the demo.
- No wagering, odds-based betting, or investment promises are included.
- Alipay is represented as a seller-provided QR/payment instruction rail, not as a custodial integration.

## Sources

- TxODDS World Cup Hackathon: https://superteam.fun/earn/hackathon/world-cup/
- TxLINE Quickstart: https://txline.txodds.com/documentation/quickstart.md
- TxLINE World Cup Free Tier: https://txline.txodds.com/documentation/worldcup.md
- TxODDS Hackathon Terms: https://txline.txodds.com/documentation/legal/hackathon-terms
