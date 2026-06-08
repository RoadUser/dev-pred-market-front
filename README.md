# Prediction Market Portal

A modern React + Tailwind frontend for the Evernode HotPocket `prediction-market-contract`. It integrates with the contract using JSON messages (as required by the backend), provides a full UI for markets, placing bets, claiming payouts, admin resolution, and wallet balance management.

## Features
- HotPocket client initialization (CDN-based)
- JSON message protocol with `{ action, ...fields }`
- Pages:
  - Markets List (filter by All/Open/Closed/Resolved)
  - Market Detail (description, status, liquidity/odds, place bet, claim)
  - Create Market (YES/NO enforced)
  - Portfolio (balance + deposit)
  - Admin Resolve (admin enforced by contract)
- Redux Toolkit for state & notifications
- React Router v7 (MemoryRouter for sandbox/preview safety)
- Tailwind CSS for responsive UI
- Mock mode for development without nodes

## Prerequisites
- Node.js 18+

## Setup
1. Install dependencies:
```bash
npm install
```

2. Configure environment:
- Copy `.env` and update as needed.
- For development without nodes, keep `VITE_MOCK_MODE=true`.
- For real nodes, set `VITE_MOCK_MODE=false` and provide `VITE_CONTRACT_URLS` as comma-separated wss URLs.

Example:
```
VITE_MOCK_MODE=false
VITE_CONTRACT_URLS=wss://your-node-1/ws,wss://your-node-2/ws
```

3. Start dev server:
```bash
npm run dev
```

Open the app at the URL shown by Vite.

## Build
```bash
npm run build
```
The production build will be in `dist/`.

## Deploy
- Serve the contents of `dist/` with any static web server.
- Ensure your `index.html` includes the HotPocket client CDN and libsodium as configured.

## Evernode/HotPocket Notes
- This contract expects JSON messages:
  - Example read: `{ "action": "listEvents" }`
  - Example write: `{ "action": "placeBet", "eventId": "...", "outcome": "YES", "amount": 10 }`
- The contract responds with `{ ok: true, data }` on success or `{ ok: false, error: { code, message } }` on failure.
- WRITE calls confirm via consensus `accepted` status; the app then refreshes via READ endpoints to reflect updates.

## Testing Tips
- Use Mock Mode to quickly iterate on UI/UX (`VITE_MOCK_MODE=true`).
- Switch to real nodes by setting `VITE_MOCK_MODE=false` and providing your node URLs.

## Project Structure
- `src/services/contract-service.ts`: HotPocket client handling and message submission (JSON-based; mock mode included)
- `src/services/api-service.ts`: Typed API wrapper mapping to backend actions
- `src/components/*`: UI components and pages
- `src/app/store.ts`: Redux store
- `src/features/*`: Redux slices

## Troubleshooting
- "HotPocket client not found": Ensure CDN scripts are loaded in `index.html` before the app script.
- "Failed to initialize HotPocket client": Check `VITE_CONTRACT_URLS` or enable `VITE_MOCK_MODE=true`.
- "Ledger rejection": The node rejected the submission; check logs and ensure action parameters are valid.

---
© {new Date().getFullYear()} Prediction Market Portal. All rights reserved.
