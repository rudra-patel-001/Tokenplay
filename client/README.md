# TokenPlay Frontend

Mobile-first virtual token arcade built with React 18, Vite, Tailwind CSS, React Router v6, Axios, and Socket.IO.

## Disclaimer
Tokens are virtual, free and have no cash value. For fun and learning only.

## Local Setup
1. `npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev`

## Mock Mode vs. Real Backend
- When `VITE_USE_MOCK=true`, all API calls route through `src/api/mock/mockDb.js` and real-time rounds run via `src/api/mock/mockSocket.js`.
- Demo account preloaded in mock mode: `demo@tokenplay.app` / `Password1!` (or register any new user for 1,000 free tokens; invite code `PLAY100` grants +100 bonus tokens).
- Skill-game sessions in mock mode deduct the entry fee at start, enforce minimum duration and score-rate limits, apply per-game daily reward caps, and award a session only once. Abandoned sessions keep their entry fee.
- Mock state is browser-session data and is for local demos only; it is not tamper-proof and must not be used for production balances or rewards.
- The client expects `POST /games/:id/session/start`, `POST /games/:id/session/finish`, `GET /games/stats`, `GET /wallet/daily-bonus`, and `POST /wallet/daily-bonus/claim` when mock mode is disabled. The backend must enforce the same rules in database transactions before setting `VITE_USE_MOCK=false`.