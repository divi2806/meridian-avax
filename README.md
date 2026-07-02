# Meridian Avalanche

Meridian Avalanche is the Avalanche expansion concept for Meridian: an AI-guided RWA perpetuals terminal for trading crypto, FX, metals, equities, and energy markets from one clean chart surface.

This repository is currently a frontend prototype. It demonstrates the intended user experience, live market display, Avalanche wallet entry point, market selector, and perp-style trading terminal. It does not yet submit real trades or include production smart contracts.

## Product Vision

Meridian on Avalanche is planned as a cross-asset perpetual trading product with three core ideas:

- **RWA perp markets:** Trade crypto, equities, FX, metals, and energy from one interface.
- **AI intent routing:** Let users describe trades in natural language, review the parsed order, then route it into the trading flow.
- **Perp-native risk controls:** Use market status, leverage limits, open interest, skew, funding, oracle freshness, and vault capacity checks before accepting exposure.

The goal is to feel like a real professional perp terminal while making cross-asset trading easier for first-time users.

## Current Scope

This repo currently includes:

- Cinematic Meridian Avalanche landing page
- Avalanche wallet connect button
- Live Pyth/Hermes price reads for supported markets
- Meridian-style market selector
- Frontend-only perp terminal layout
- Lightweight Charts OHLCV-style chart surface
- Long/short order ticket preview
- Open positions preview table
- Responsive visual design foundation

This repo currently does not include:

- Deployed Avalanche contracts
- Real order submission
- Real margin accounting
- Real vault liquidity
- Keeper/indexer backend
- Liquidation or funding execution
- Production authentication or account state

## Tech Stack

- **React 18**
- **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **lightweight-charts**
- **lucide-react**
- **Pyth Hermes price feeds**

## Local Development

Install dependencies:

```bash
npm install
```

Run the local dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Architecture

The current prototype is intentionally simple:

```mermaid
flowchart TD
  User["User"]
  UI["React / Vite Frontend"]
  Hermes["Pyth Hermes API"]
  Wallet["Avalanche Wallet"]
  Chart["Chart + Market UI"]
  Ticket["Order Ticket Preview"]

  User --> UI
  UI --> Hermes
  UI --> Wallet
  Hermes --> Chart
  Chart --> Ticket
```

The planned production architecture is larger:

```mermaid
flowchart TD
  Trader["Trader Wallet"]
  Frontend["Meridian Avalanche App"]
  Intent["AI Intent Parser"]
  Oracle["Pyth / Oracle Layer"]
  Contracts["Avalanche Perps Contracts"]
  Vault["Liquidity Vault"]
  Margin["Margin Accounts"]
  Indexer["Indexer"]
  Keeper["Keeper Workers"]
  DB["Database"]
  Dashboard["Portfolio / Activity / Risk UI"]

  Trader --> Frontend
  Frontend --> Intent
  Frontend --> Oracle
  Frontend --> Contracts
  Contracts --> Vault
  Contracts --> Margin
  Contracts --> Indexer
  Oracle --> Contracts
  Indexer --> DB
  DB --> Dashboard
  Keeper --> Oracle
  Keeper --> Contracts
  Frontend --> Dashboard
```

## Planned Product Modules

### 1. Trading Terminal

The trading terminal will be the main product surface:

- Market selector
- Live OHLCV chart
- Long/short order ticket
- Collateral and leverage controls
- Entry, liquidation, fee, and funding previews
- Position table
- Recent activity
- Market status indicators

### 2. AI Intent Engine

The AI intent layer will convert natural-language requests into structured trade drafts.

Example:

> Open a TSLA long with 500 collateral at 3x when the market opens.

Planned flow:

1. User writes intent.
2. Parser extracts market, side, collateral, leverage, order type, and optional trigger.
3. UI shows a review card.
4. User approves.
5. The order routes to the trading engine.

### 3. Perp Contracts

The planned smart contract system should include:

- Market registry
- Margin accounts
- Vault liquidity
- Position lifecycle
- Open/reduce/close flows
- Funding accounting
- Skew controls
- Max open interest limits
- Liquidation checks
- Oracle freshness checks

### 4. Vault and Risk Engine

The vault backs profitable traders and absorbs losses. The risk system should prevent the protocol from taking unsafe exposure.

Planned checks:

- Maximum open interest per market
- Long/short skew limits
- Vault solvency guard
- Maximum leverage per asset class
- Market-hours checks for non-24/7 assets
- Oracle confidence and staleness checks
- Liquidation buffer checks

### 5. Keeper and Automation

Production automation should run outside the browser.

Planned keeper responsibilities:

- Trigger conditional orders
- Execute TP/SL when allowed
- Scan for liquidations
- Refresh funding
- Retry failed jobs safely
- Avoid duplicate execution
- Emit alerts and health status

### 6. Indexer and APIs

The frontend should not rely only on direct chain reads for every user view.

Planned indexer responsibilities:

- Persist positions
- Persist trades
- Persist account history
- Backfill protocol events
- Serve portfolio/activity APIs
- Track keeper health
- Track market risk stats

## Market Coverage

Initial frontend market set:

- AVAX/USD
- BTC/USD
- ETH/USD
- SUI/USD
- TSLA/USD
- AAPL/USD
- MSFT/USD
- NVDA/USD
- XAU/USD
- EUR/USD
- USOIL/USD

The goal is to support both crypto-native and real-world asset markets in a unified perp interface.

## Design Direction

The UI direction is cinematic but still trading-native:

- Dark Avalanche-inspired palette
- Red accent system
- Minimal glass surfaces
- Instrument Serif display typography on landing sections
- Compact trading terminal density
- Real chart-first experience
- Square asset logo tiles
- Clean order ticket and position table

The landing page is meant to sell the vision. The DEX view is meant to show how the real product would feel.

## Roadmap

### Phase 1: Frontend Prototype

- Landing page
- Live Pyth prices
- Chart surface
- Market selector
- Wallet connect
- Order ticket preview

Status: in progress.

### Phase 2: Avalanche Contract Prototype

- Margin account contract
- Market registry
- Vault contract
- Position open/close logic
- Oracle validation
- Basic risk checks

### Phase 3: Real Trading Integration

- Connect frontend to contracts
- Build real transaction flow
- Add position state
- Add account balances
- Add activity history
- Add error/loading/empty states

### Phase 4: Automation

- Conditional orders
- TP/SL
- Keeper worker
- Liquidation scanner
- Funding cranks
- Health monitoring

### Phase 5: Production Readiness

- Audits
- Risk simulation
- Monitoring
- Deployment pipelines
- Market parameter governance
- Liquidity planning
- Mainnet readiness review

## Repository Structure

```text
meridian-avalanche/
  public/
    assets/              # Background video and static assets
  src/
    App.tsx              # Main landing + DEX prototype
    index.css            # Global styles and animations
    main.tsx             # React entrypoint
  index.html
  package.json
  vite.config.ts
```

## Important Notes

- This is a frontend concept for the Avalanche version of Meridian.
- The current order ticket is a preview flow, not a real trading transaction.
- Live market prices come from Pyth Hermes where available.
- Historical candles are frontend-generated from live price context for demonstration until a proper market data service is added.
- Production trading requires smart contracts, keeper workers, indexer infrastructure, and risk review.

## License

Private prototype. Add a license before publishing publicly.
