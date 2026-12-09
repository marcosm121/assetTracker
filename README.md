# Assets Tracker

Mobile-first web application for tracking Argentine financial market assets (CEDEARs, local stocks, and bonds). It displays real-time prices in ARS and USD (MEP-adjusted), historical price charts and period variations, USD exchange rates, and LLM-curated market news.

| Watchlist | Asset Detail & Chart | Curated News |
|:---:|:---:|:---:|
| ![Assets Tracker - Watchlist](public/main-screen.png) | ![Assets Tracker - Asset Detail](public/asset-detail.png) | ![Assets Tracker - News Summary](public/news-detail.png) |

## Features

- **Watchlist** — Tracked assets with current ARS/USD prices and configurable variation windows (`1D`, `1W`, `1M`, `3M`), persisted via local user preferences.
- **Asset Detail & Historical Chart** — Interactive price history chart (`AssetChart`) and a breakdown of variations across all four periods.
- **USD Exchange Rates** — Live `oficial`, `blue`, `MEP (bolsa)`, and `CCL` rates with historical variation comparisons.
- **Curated Market News** — Dedicated news feed powered by the backend's LLM pipeline, with individual article views rendering markdown summaries.
- **Watchlist Management** — Add or remove tickers in real time via a dedicated drawer/screen.

## Architecture & Ecosystem

`assetTracker` is the frontend of a three-part personal investment stack:

- **[assetTracker](https://github.com/marcosm121/assetTracker)** (this repo) — React UI consuming the API through a decoupled `InvestorDataAdapter`.
- **[investorData](https://github.com/marcosm121/investorData)** — Express/TypeScript/MongoDB backend providing market quotes, daily historical snapshots, and LLM-curated news.
- **[Prompt Inventory](https://github.com/marcosm121/Prompt-Inventory)** — Runtime prompt server used by `investorData` to manage the news selection and summarization prompts without redeploying.

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS
- Zustand (watchlist and user preferences state)
- React Router
- Vitest (unit tests for adapters, formatters, variation math, and storage)

## Setup

### Requirements

Requires the [investorData](https://github.com/marcosm121/investorData) backend running at `http://localhost:3000` (or set `VITE_INVESTOR_DATA_URL` in `.env`).

### Development

```bash
npm install
npm run dev       # Development server with hot reload
npm test          # Run unit tests
npm run build     # Production build
npm run lint      # Run ESLint
```
