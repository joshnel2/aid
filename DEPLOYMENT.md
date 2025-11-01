# ?? BOSS WALLET - DEPLOYMENT GUIDE

Complete step-by-step deployment instructions.

---

## ?? PRE-DEPLOYMENT CHECKLIST

- [ ] All API keys configured in `.env.local`
- [ ] Stripe product created ($299/month)
- [ ] MoonPay account verified
- [ ] Telegram bot created
- [ ] Domain name ready (optional but recommended)
- [ ] App icons generated (all sizes)

---

## 1?? VERCEL DEPLOYMENT

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial BOSS WALLET commit"
git branch -M main
git remote add origin https://github.com/yourusername/boss-wallet.git
git push -u origin main
```

### Step 2: Connect to Vercel
1. Go to [https://vercel.com](https://vercel.com)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Framework: **Next.js**
5. Root Directory: `./`

### Step 3: Environment Variables
Add these in Vercel Dashboard ? Settings ? Environment Variables:

```env
NEXT_PUBLIC_STRIPE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
STRIPE_PRICE_ID=price_xxxxx

NEXT_PUBLIC_MOONPAY_KEY=pk_live_xxxxx
MOONPAY_SECRET_KEY=sk_live_xxxxx

COINGECKO_API_KEY=CG-xxxxx
DEBANK_API_KEY=xxxxx
GROK_API_KEY=xai-xxxxx
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz

NEXT_PUBLIC_APP_URL=https://boss-wallet.vercel.app
```

### Step 4: Deploy
Click **"Deploy"** button. Wait 2-3 minutes.

Your app will be live at: `https://boss-wallet.vercel.app`

---

## 2?? WEBHOOK CONFIGURATION

### Stripe Webhooks
1. Go to [https://dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)
2. Click **"Add endpoint"**
3. Endpoint URL: `https://boss-wallet.vercel.app/api/stripe`
4. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy **Signing secret** ? Update `STRIPE_WEBHOOK_SECRET` in Vercel

### MoonPay Webhooks
1. Go to MoonPay Dashboard ? Webhooks
2. Add webhook URL: `https://boss-wallet.vercel.app/api/moonpay`
3. Select event: `transaction_updated`
4. Save

---

## 3?? CUSTOM DOMAIN (Optional)

### Add Domain in Vercel
1. Vercel Dashboard ? Settings ? Domains
2. Add your domain: `boss-wallet.com`
3. Follow DNS configuration instructions
4. Update `NEXT_PUBLIC_APP_URL` to `https://boss-wallet.com`
5. Re-deploy

### Update Webhooks
- Update Stripe webhook URL to `https://boss-wallet.com/api/stripe`
- Update MoonPay webhook URL to `https://boss-wallet.com/api/moonpay`

---

## 4?? MOBILE APP BUILD

### iOS App

#### Prerequisites
- macOS with Xcode installed
- Apple Developer account ($99/year)

#### Build Steps
```bash
# 1. Build web app
npm run build

# 2. Sync with Capacitor
npm run cap:sync

# 3. Open Xcode
npm run cap:ios
```

#### In Xcode:
1. Open `ios/App/App.xcworkspace`
2. Select your team in **Signing & Capabilities**
3. Update **Bundle Identifier**: `com.bosswallet.app`
4. Update **Display Name**: `BOSS WALLET`
5. Add icons in `Assets.xcassets`
6. Product ? Archive
7. Distribute App ? App Store Connect
8. Submit for review

### Android App

#### Prerequisites
- Android Studio installed
- Google Play Developer account ($25 one-time)

#### Build Steps
```bash
# 1. Build web app
npm run build

# 2. Sync with Capacitor
npm run cap:sync

# 3. Open Android Studio
npm run cap:android
```

#### In Android Studio:
1. Open `android/` folder
2. Update `applicationId` in `build.gradle`: `com.bosswallet.app`
3. Update app name in `strings.xml`: `BOSS WALLET`
4. Add icons in `res/mipmap-*` folders
5. Build ? Generate Signed Bundle/APK
6. Choose **Android App Bundle**
7. Create/select keystore
8. Upload to Google Play Console
9. Submit for review

---

## 5?? IPFS DEPLOYMENT (Optional - for resilience)

### Using nft.storage
```bash
# Install IPFS CLI
npm install -g ipfs-deploy

# Build static export
npm run build
npx next export

# Deploy to IPFS
npx ipfs-deploy out/ --provider nftstorage --token YOUR_NFT_STORAGE_TOKEN
```

Your app will be accessible via:
- `https://YOUR_CID.ipfs.nftstorage.link`
- `ipfs://YOUR_CID`

---

## 6?? MONITORING & ANALYTICS

### Vercel Analytics
Already included. View in Vercel Dashboard ? Analytics.

### Error Tracking (Optional)
Add Sentry:
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

### User Analytics (Optional)
Add Google Analytics or Plausible in `app/layout.tsx`.

---

## 7?? TESTING PRODUCTION

### Test Checklist
- [ ] Wallet creation works
- [ ] MoonPay widget loads
- [ ] Stripe checkout redirects correctly
- [ ] Dashboard loads portfolio
- [ ] AI signals generate
- [ ] Trade execution works
- [ ] Telegram notifications send
- [ ] PWA installs on mobile
- [ ] All environment variables working

### Test Payments
Use Stripe test cards:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`

---

## 8?? GO LIVE

### Final Steps
1. Switch all API keys to **production** (not test/sandbox)
2. Test with real (small) payment
3. Set up customer support email
4. Create privacy policy & terms of service pages
5. Enable HTTPS only
6. Set up backup/monitoring

### Marketing
- Twitter/X announcement
- Product Hunt launch
- Reddit (r/CryptoTechnology, r/ethtrader)
- YouTube demo video
- Blog post on Medium

---

## ?? SECURITY CHECKLIST

- [ ] All secrets in environment variables (not code)
- [ ] HTTPS enforced
- [ ] CSP headers configured
- [ ] Rate limiting enabled
- [ ] Private keys never logged
- [ ] Webhook signatures verified
- [ ] Input validation on all API routes
- [ ] CORS configured properly

---

## ?? REVENUE TRACKING

Track in Stripe Dashboard:
- MRR (Monthly Recurring Revenue)
- Churn rate
- Trial conversion rate
- Average customer lifetime value

Target: **100 users = $29,900/month**

---

## ?? TROUBLESHOOTING

### Webhook Not Firing
- Check webhook URL is correct
- Verify signing secret matches
- Check Vercel function logs
- Test with Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe`

### Mobile App Build Fails
- Update Xcode to latest version
- Clean build: `npx cap sync --clean`
- Delete `Podfile.lock` and `Pods` folder, then `pod install`

### API Rate Limits
- CoinGecko free tier: 10-50 calls/min
- Upgrade to Pro for production

---

## ?? SUPPORT

For deployment issues:
- Vercel: [https://vercel.com/support](https://vercel.com/support)
- Capacitor: [https://capacitorjs.com/docs](https://capacitorjs.com/docs)
- Stripe: [https://support.stripe.com](https://support.stripe.com)

---

**?? CONGRATULATIONS! Your BOSS WALLET is now LIVE!**

Start acquiring customers and generating revenue. ??
