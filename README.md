# ?? BOSS WALLET - AI Crypto Trading Platform

**Production-ready AI-powered crypto wallet with automated trading. $299/month.**

![BOSS WALLET](https://img.shields.io/badge/Price-%24299%2Fmonth-9D4EDD?style=for-the-badge)
![License](https://img.shields.io/badge/License-Proprietary-red?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)

---

## ?? FEATURES

### ? Wallet Management
- **BIP39 12-word mnemonic generation**
- **Ethereum (m/44'/60'/0'/0/0) & Solana (m/44'/501'/0'/0') derivation**
- **QR codes, copy buttons, encrypted keystore export**
- **Secure storage in IndexedDB**

### ? Fiat On-Ramp
- **MoonPay integration** - Buy ETH, SOL, USDC with credit card
- **$50-$10,000 range**
- **Auto-deposit detection via webhook**
- **Triggers AI analysis after funding**

### ? AI Trading Engine
- **Real-time portfolio tracking** (CoinGecko + DeBank APIs)
- **Technical indicators**: RSI(14), MACD, Bollinger Bands
- **Grok AI** signal generation (or fallback algorithm)
- **Confidence scoring (0-100%)**
- **BUY/SELL/HOLD/DCA/GRID strategies**

### ? Trade Execution
- **Uniswap V3** (Ethereum swaps)
- **Jupiter Aggregator** (Solana swaps)
- **Gas estimation & slippage control**
- **Trade history in IndexedDB**
- **Real-time P&L tracking**

### ? Telegram Alerts
- **@BotFather bot integration**
- **Real-time trade notifications**
- **Portfolio updates**
- **AI signal alerts**

### ? Stripe Subscription
- **$299/month recurring**
- **3-day free trial**
- **Webhook handling for subscription events**
- **Feature gating**

### ? Mobile App
- **Progressive Web App (PWA)**
- **Capacitor iOS/Android builds**
- **Offline support**
- **Add to Home Screen**

### ? Security
- **CSP headers, X-Frame-Options, X-Content-Type-Options**
- **Password-encrypted keystore**
- **No private keys in localStorage**
- **Rate limiting on trades (5/hour)**
- **Risk disclaimers on all pages**

---

## ?? INSTALLATION

### 1. Clone & Install
```bash
git clone <your-repo>
cd boss-wallet
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in your API keys:
```env
# Stripe
NEXT_PUBLIC_STRIPE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
STRIPE_PRICE_ID=price_xxxxx

# MoonPay
NEXT_PUBLIC_MOONPAY_KEY=pk_live_xxxxx
MOONPAY_SECRET_KEY=sk_live_xxxxx

# CoinGecko Pro
COINGECKO_API_KEY=CG-xxxxx

# DeBank
DEBANK_API_KEY=xxxxx

# Grok AI
GROK_API_KEY=xai-xxxxx

# Telegram
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz

# App URL
NEXT_PUBLIC_APP_URL=https://boss-wallet.vercel.app
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## ?? DEPLOYMENT

### Deploy to Vercel
```bash
npm run deploy
```

Or click:
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/boss-wallet)

### Environment Variables in Vercel
Add all `.env.local` variables in:
**Vercel Dashboard ? Settings ? Environment Variables**

### Webhook Setup
1. **Stripe Webhook**: `https://your-domain.com/api/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.*`, `invoice.*`

2. **MoonPay Webhook**: `https://your-domain.com/api/moonpay`
   - Event: `transaction_updated`

---

## ?? BUILD MOBILE APP

### iOS
```bash
npm run build
npm run cap:sync
npm run cap:ios
```

In Xcode:
1. Open `ios/App/App.xcworkspace`
2. Select your team/provisioning profile
3. Build & Archive
4. Submit to App Store

### Android
```bash
npm run build
npm run cap:sync
npm run cap:android
```

In Android Studio:
1. Open `android/` folder
2. Build ? Generate Signed Bundle/APK
3. Upload to Google Play Console

---

## ?? API KEYS SETUP

### Stripe
1. Go to [https://dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
2. Copy **Publishable key** ? `NEXT_PUBLIC_STRIPE_KEY`
3. Copy **Secret key** ? `STRIPE_SECRET_KEY`
4. Create product: $299/month ? Copy **Price ID** ? `STRIPE_PRICE_ID`
5. Set up webhook: [https://dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)
   - Endpoint: `https://your-domain.com/api/stripe`
   - Copy **Signing secret** ? `STRIPE_WEBHOOK_SECRET`

### MoonPay
1. Go to [https://www.moonpay.com/dashboard/api-keys](https://www.moonpay.com/dashboard/api-keys)
2. Copy **Publishable API Key** ? `NEXT_PUBLIC_MOONPAY_KEY`
3. Copy **Secret API Key** ? `MOONPAY_SECRET_KEY`
4. Set up webhook in dashboard ? `https://your-domain.com/api/moonpay`

### CoinGecko
1. Go to [https://www.coingecko.com/en/api/pricing](https://www.coingecko.com/en/api/pricing)
2. Sign up for Pro plan ($129/mo for production)
3. Copy **API Key** ? `COINGECKO_API_KEY`

### DeBank
1. Go to [https://docs.open.debank.com/](https://docs.open.debank.com/)
2. Request API access
3. Copy **Access Key** ? `DEBANK_API_KEY`

### Grok AI
1. Go to [https://x.ai/api](https://x.ai/api)
2. Sign up and create API key
3. Copy **API Key** ? `GROK_API_KEY`

### Telegram Bot
1. Open Telegram, search for **@BotFather**
2. Send `/newbot` and follow instructions
3. Copy **Bot Token** ? `TELEGRAM_BOT_TOKEN`
4. Users get their Chat ID from **@userinfobot**

---

## ?? TESTING

### Run Local Tests
```bash
# Test wallet generation
node -e "const {generateWallet} = require('./lib/wallet'); console.log(generateWallet())"

# Test indicators
npm run test:indicators

# Test API routes
curl http://localhost:3000/api/portfolio?address=0x123...
```

### Test Webhooks Locally (ngrok)
```bash
ngrok http 3000
# Use ngrok URL for Stripe/MoonPay webhooks during development
```

---

## ?? ARCHITECTURE

```
boss-wallet/
??? app/
?   ??? page.tsx                 # Landing page + Stripe checkout
?   ??? wallet/page.tsx          # Wallet creation/restore
?   ??? dashboard/page.tsx       # Trading dashboard
?   ??? api/
?       ??? stripe/route.ts      # Stripe webhook
?       ??? moonpay/route.ts     # MoonPay webhook
?       ??? trade/route.ts       # Trade execution
?       ??? portfolio/route.ts   # Portfolio data
??? components/
?   ??? WalletCreator.tsx        # Wallet generation UI
?   ??? PortfolioChart.tsx       # Charts (pie, line)
?   ??? SignalCard.tsx           # AI signal display
?   ??? TradeModal.tsx           # Trade confirmation
?   ??? MoonPayWidget.tsx        # Fiat on-ramp
?   ??? TelegramSetup.tsx        # Telegram config
??? lib/
?   ??? wallet.ts                # BIP39, ETH/SOL derivation
?   ??? indicators.ts            # RSI, MACD, Bollinger Bands
?   ??? aiEngine.ts              # Grok AI integration
?   ??? coingecko.ts             # Price data
?   ??? debank.ts                # Portfolio balances
?   ??? swap.ts                  # Uniswap + Jupiter
?   ??? telegram.ts              # Telegram notifications
?   ??? moonpay.ts               # MoonPay integration
?   ??? storage.ts               # IndexedDB wrapper
??? public/
?   ??? manifest.json            # PWA manifest
?   ??? sw.js                    # Service worker
?   ??? icons/                   # App icons
??? capacitor.config.ts          # Capacitor config
??? vercel.json                  # Vercel deployment
??? package.json
```

---

## ?? REVENUE MODEL

- **$299/month subscription** (Stripe)
- **3-day free trial**
- Target: 100 users = **$29,900/month** ($358,800/year)

---

## ?? LEGAL DISCLAIMER

**IMPORTANT**: This software is provided AS-IS for educational/demonstration purposes.

- ? **NOT financial advice**
- ? **NOT a licensed financial service**
- ? **Users may lose money trading crypto**
- ? **Include proper disclaimers on all pages**
- ? **Consult a lawyer before launching commercially**
- ? **Comply with local regulations (FinCEN, SEC, etc.)**

---

## ??? TECH STACK

- **Next.js 14** (app router)
- **Tailwind CSS** + custom cyberpunk theme
- **RainbowKit + wagmi** (Ethereum)
- **@solana/web3.js** (Solana)
- **Uniswap V3 SDK** + **Jupiter API**
- **Stripe** (payments)
- **MoonPay** (fiat on-ramp)
- **CoinGecko** + **DeBank** (data)
- **Grok AI** (signals)
- **Telegram Bot API** (alerts)
- **Dexie** (IndexedDB)
- **Capacitor** (iOS/Android)
- **Vercel** (hosting)

---

## ?? SUPPORT

For issues, contact: **support@boss-wallet.com** (set up your own email)

---

## ?? LICENSE

**Proprietary** - All rights reserved. Not open source.

---

## ?? ROADMAP

- [ ] Add more chains (BSC, Polygon, Arbitrum)
- [ ] Copy trading (follow top traders)
- [ ] NFT portfolio tracking
- [ ] Advanced charting (TradingView integration)
- [ ] Multi-wallet management
- [ ] Social trading leaderboard

---

**Built with ?? by the BOSS WALLET team**

**Ready to deploy. Ready to profit. ??**
