# Street Hustle — Telegram Mini App Idle Clicker Game

Street Hustle is a production-ready Telegram Mini App idle clicker game built with a Node.js + SQLite backend and a pure HTML/CSS/JS frontend. The game supports offline play, auto-syncs when reconnected, and integrates with the Telegram WebApp SDK.

## Prerequisites
- Node.js 18+
- npm

## Installation
1. Install dependencies:
   - `npm install`
2. Create environment file:
   - Copy `.env.example` to `.env`
   - Fill `TELEGRAM_BOT_TOKEN`

## Running Locally
- Development:
  - `npm run dev`
- Production:
  - `npm start`

The server serves the frontend from `client/` and exposes the API at `/api/*`.

## Deployment
- Set `NODE_ENV=production`
- Configure `PORT`, `DB_PATH`, and `TELEGRAM_BOT_TOKEN`
- Run `npm start`

## Telegram Bot Setup
1. Create a bot via BotFather and copy the token to `.env`.
2. Create a Mini App and set its URL to your deployed frontend.
3. Test in Telegram by opening the Mini App.

## API Summary
- `POST /api/player/init`
- `GET /api/player/:telegram_id`
- `POST /api/player/:telegram_id/tap`
- `POST /api/player/:telegram_id/sync`
- `GET /api/business/types`
- `POST /api/business/buy`
- `POST /api/business/upgrade`
- `GET /api/character/definitions`
- `POST /api/character/open-case`
- `GET /api/leaderboard?type=money&limit=50`
- `GET /api/referral/:telegram_id`
- `POST /api/referral/claim`

## Game Mechanics
- Tap to earn money, double-tap grants a multiplier.
- Buy and upgrade businesses to generate passive income.
- Open cases to collect characters that boost earnings.
- Offline earnings are calculated on login (up to 8 hours).
- Leaderboards and referrals are fully supported.

## Environment Variables
```
PORT=3000
DB_PATH=./database/game.db
TELEGRAM_BOT_TOKEN=your_bot_token_here
NODE_ENV=development
```
