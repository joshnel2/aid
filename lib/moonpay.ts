import crypto from 'crypto';

export interface MoonPayWidgetConfig {
  apiKey: string;
  walletAddress: string;
  currencyCode: string;
  baseCurrencyCode?: string;
  baseCurrencyAmount?: string;
  colorCode?: string;
  language?: string;
}

/**
 * Generate MoonPay widget URL
 */
export function getMoonPayWidgetUrl(config: MoonPayWidgetConfig): string {
  const params = new URLSearchParams({
    apiKey: config.apiKey,
    walletAddress: config.walletAddress,
    currencyCode: config.currencyCode,
    baseCurrencyCode: config.baseCurrencyCode || 'usd',
    colorCode: config.colorCode || '9D4EDD',
    language: config.language || 'en',
    redirectURL: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  });

  if (config.baseCurrencyAmount) {
    params.append('baseCurrencyAmount', config.baseCurrencyAmount);
  }

  // Sign the URL for production
  const url = `https://buy.moonpay.com?${params.toString()}`;
  
  if (process.env.MOONPAY_SECRET_KEY) {
    const signature = crypto
      .createHmac('sha256', process.env.MOONPAY_SECRET_KEY)
      .update(new URL(url).search)
      .digest('base64');
    
    return `${url}&signature=${encodeURIComponent(signature)}`;
  }

  return url;
}

/**
 * Verify MoonPay webhook signature
 */
export function verifyMoonPayWebhook(
  signature: string,
  payload: string
): boolean {
  if (!process.env.MOONPAY_SECRET_KEY) {
    console.warn('MoonPay secret key not configured');
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.MOONPAY_SECRET_KEY)
    .update(payload)
    .digest('hex');

  return signature === expectedSignature;
}

/**
 * Parse MoonPay transaction event
 */
export interface MoonPayTransaction {
  id: string;
  status: 'pending' | 'waitingAuthorization' | 'completed' | 'failed';
  walletAddress: string;
  cryptoCurrency: string;
  cryptoAmount: number;
  baseCurrency: string;
  baseCurrencyAmount: number;
  createdAt: string;
  updatedAt: string;
}

export function parseMoonPayWebhook(payload: any): MoonPayTransaction {
  return {
    id: payload.id,
    status: payload.status,
    walletAddress: payload.walletAddress,
    cryptoCurrency: payload.currency?.code,
    cryptoAmount: payload.cryptoAmount,
    baseCurrency: payload.baseCurrency?.code,
    baseCurrencyAmount: payload.baseCurrencyAmount,
    createdAt: payload.createdAt,
    updatedAt: payload.updatedAt,
  };
}

/**
 * Check supported currencies
 */
export const SUPPORTED_CURRENCIES = [
  { code: 'eth', name: 'Ethereum', network: 'ethereum' },
  { code: 'sol', name: 'Solana', network: 'solana' },
  { code: 'usdc', name: 'USD Coin', network: 'ethereum' },
  { code: 'usdc_sol', name: 'USD Coin (Solana)', network: 'solana' },
];

/**
 * Get minimum purchase amount
 */
export function getMinimumPurchaseAmount(currency: string): number {
  const minimums: { [key: string]: number } = {
    eth: 0.01, // ~$32
    sol: 0.25, // ~$45
    usdc: 50,
    usdc_sol: 50,
  };

  return minimums[currency] || 50;
}
