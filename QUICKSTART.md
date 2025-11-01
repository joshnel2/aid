# ? BOSS WALLET - QUICKSTART

Get up and running in 5 minutes.

---

## ?? FASTEST PATH TO RUNNING

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
```bash
cp .env.example .env.local
```

### 3. Add API Keys (Minimum Required)
Edit `.env.local`:
```env
# These are REQUIRED for basic functionality:
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional (app works in demo mode without these):
NEXT_PUBLIC_STRIPE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
COINGECKO_API_KEY=CG-...
TELEGRAM_BOT_TOKEN=...
```

### 4. Run Development Server
```bash
npm run dev
```

### 5. Open Browser
Go to: [http://localhost:3000](http://localhost:3000)

---

## ?? DEMO MODE

**The app works WITHOUT API keys in demo mode!**

What works in demo mode:
- ? Wallet creation (fully functional BIP39)
- ? Portfolio display (mock data)
- ? AI signals (fallback algorithm)
- ? Trade simulation (no real transactions)
- ? All UI components

What requires API keys:
- ? Real portfolio data (needs DeBank/CoinGecko)
- ? Real trade execution (needs wallet private keys)
- ? Stripe payments (needs Stripe keys)
- ? Telegram alerts (needs bot token)

---

## ?? TEST ON MOBILE

### Quick PWA Test
1. Run `npm run dev`
2. Use ngrok: `ngrok http 3000`
3. Open ngrok URL on phone
4. Add to Home Screen
5. Test PWA features

---

## ?? GET FREE API KEYS (5 min)

### CoinGecko (Free tier)
1. Go to: [https://www.coingecko.com/en/api](https://www.coingecko.com/en/api)
2. Sign up (free)
3. Get API key
4. Add to `.env.local`

### Telegram Bot (Free)
1. Open Telegram
2. Search: `@BotFather`
3. Send: `/newbot`
4. Follow instructions
5. Copy token to `.env.local`

### Stripe Test Mode (Free)
1. Go to: [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Sign up
3. Get test keys (starts with `pk_test_` and `sk_test_`)
4. Add to `.env.local`

---

## ?? TEST FEATURES

### Test Wallet Creation
1. Go to `/wallet`
2. Click "Create New Wallet"
3. Save the recovery phrase
4. Confirm and continue

### Test AI Signals
1. Go to `/dashboard`
2. Click "Signals" tab
3. View AI-generated trading signals
4. Click "Execute Trade" (simulation)

### Test Telegram Setup
1. Go to `/dashboard`
2. Click "Fund" tab
3. Scroll to Telegram section
4. Get Chat ID from `@userinfobot`
5. Save settings

---

## ??? COMMON ISSUES

### Port 3000 Already in Use
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

### Module Not Found
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Wallet Not Persisting
- Check browser IndexedDB is enabled
- Try incognito mode
- Clear browser cache

---

## ?? NEXT STEPS

1. **Read full README.md** for detailed documentation
2. **Check DEPLOYMENT.md** for production deployment
3. **Get production API keys** (see README)
4. **Deploy to Vercel** (`npm run deploy`)
5. **Build mobile apps** (`npm run cap:sync`)

---

## ?? PRO TIPS

- Use **Stripe test cards** for payment testing: `4242 4242 4242 4242`
- Test webhooks locally with **Stripe CLI**: `stripe listen`
- Generate icons using **icon.kitchen** (see icon-generation-instructions.txt)
- Monitor API calls in browser DevTools ? Network tab
- Check Vercel function logs for debugging

---

## ?? NEED HELP?

- **Documentation**: See README.md
- **Deployment**: See DEPLOYMENT.md
- **Icons**: See icon-generation-instructions.txt
- **Issues**: Check browser console for errors

---

**?? You're ready to build! Start with `npm run dev`**
