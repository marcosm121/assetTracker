# Assets Tracker

Web application for tracking Argentine financial market assets. Displays prices in ARS and USD, period-over-period variations, USD exchange rates, and market news.

![Assets Tracker - Watchlist](public/main-screen.png)

## Features

- **Watchlist** — list of assets with current price in ARS/USD and configurable variation (1D, 1W, 1M, 3M)
- **Asset detail** — current price and variation grid across all four periods
- **USD rates** — official, blue, MEP (bolsa), and CCL exchange rates with historical variation
- **News** — market news feed with markdown summaries per article
- **Add/remove tickers** — add and remove assets in real time

## Tech Stack

- React + TypeScript + Vite
- Zustand (global state)
- React Router
- Vitest (unit tests)

## Requirements

Requires the [investorData](https://github.com/marcosm121/investorData) backend running at `http://localhost:3000` (or configure `VITE_INVESTOR_DATA_URL` in `.env`).

## Development

```bash
npm install
npm run dev       # development server with hot reload
npm test          # unit tests
npm run build     # production build
npm run lint      # linter
```
