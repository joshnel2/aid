import axios from 'axios';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const COINGECKO_PRO_API = 'https://pro-api.coingecko.com/api/v3';

export interface CoinPrice {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d?: number;
}

export interface HistoricalPrice {
  timestamp: number;
  price: number;
}

/**
 * Get current prices for multiple coins
 */
export async function getCurrentPrices(
  coinIds: string[] = ['ethereum', 'solana', 'usd-coin', 'bitcoin']
): Promise<CoinPrice[]> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;
    const baseUrl = apiKey ? COINGECKO_PRO_API : COINGECKO_API;
    
    const response = await axios.get(`${baseUrl}/coins/markets`, {
      params: {
        vs_currency: 'usd',
        ids: coinIds.join(','),
        order: 'market_cap_desc',
        per_page: 100,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h,7d',
      },
      headers: apiKey ? { 'x-cg-pro-api-key': apiKey } : {},
    });

    return response.data;
  } catch (error) {
    console.error('CoinGecko API error:', error);
    // Fallback mock data
    return [
      {
        id: 'ethereum',
        symbol: 'eth',
        name: 'Ethereum',
        current_price: 3200,
        market_cap: 385000000000,
        price_change_24h: 80,
        price_change_percentage_24h: 2.56,
        price_change_percentage_7d: 5.2,
      },
      {
        id: 'solana',
        symbol: 'sol',
        name: 'Solana',
        current_price: 180,
        market_cap: 82000000000,
        price_change_24h: 5.4,
        price_change_percentage_24h: 3.09,
        price_change_percentage_7d: 12.4,
      },
      {
        id: 'usd-coin',
        symbol: 'usdc',
        name: 'USD Coin',
        current_price: 1.0,
        market_cap: 28000000000,
        price_change_24h: 0.001,
        price_change_percentage_24h: 0.01,
        price_change_percentage_7d: 0.02,
      },
    ];
  }
}

/**
 * Get historical prices for a coin (for indicator calculations)
 */
export async function getHistoricalPrices(
  coinId: string,
  days: number = 30
): Promise<HistoricalPrice[]> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;
    const baseUrl = apiKey ? COINGECKO_PRO_API : COINGECKO_API;
    
    const response = await axios.get(
      `${baseUrl}/coins/${coinId}/market_chart`,
      {
        params: {
          vs_currency: 'usd',
          days: days,
          interval: days <= 1 ? 'hourly' : 'daily',
        },
        headers: apiKey ? { 'x-cg-pro-api-key': apiKey } : {},
      }
    );

    return response.data.prices.map(([timestamp, price]: [number, number]) => ({
      timestamp,
      price,
    }));
  } catch (error) {
    console.error('CoinGecko historical data error:', error);
    // Generate mock historical data
    const now = Date.now();
    const prices: HistoricalPrice[] = [];
    let basePrice = coinId === 'ethereum' ? 3200 : coinId === 'solana' ? 180 : 1;
    
    for (let i = days; i >= 0; i--) {
      const variance = (Math.random() - 0.5) * 0.1; // ?5% variance
      const price = basePrice * (1 + variance);
      prices.push({
        timestamp: now - i * 24 * 60 * 60 * 1000,
        price,
      });
      basePrice = price;
    }
    
    return prices;
  }
}

/**
 * Get coin details
 */
export async function getCoinDetails(coinId: string): Promise<any> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY;
    const baseUrl = apiKey ? COINGECKO_PRO_API : COINGECKO_API;
    
    const response = await axios.get(`${baseUrl}/coins/${coinId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
      },
      headers: apiKey ? { 'x-cg-pro-api-key': apiKey } : {},
    });

    return response.data;
  } catch (error) {
    console.error('CoinGecko coin details error:', error);
    return null;
  }
}

/**
 * Search coins
 */
export async function searchCoins(query: string): Promise<any[]> {
  try {
    const response = await axios.get(`${COINGECKO_API}/search`, {
      params: { query },
    });

    return response.data.coins.slice(0, 10);
  } catch (error) {
    console.error('CoinGecko search error:', error);
    return [];
  }
}
