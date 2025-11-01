import { NextRequest, NextResponse } from 'next/server';
import { getWalletBalances } from '@/lib/debank';
import { getCurrentPrices, getHistoricalPrices } from '@/lib/coingecko';
import { calculateRSI, calculateMACD, calculateBollingerBands } from '@/lib/indicators';
import { generateTradingSignals } from '@/lib/aiEngine';

/**
 * GET /api/portfolio?address=0x... - Get portfolio analysis
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Wallet address required' },
        { status: 400 }
      );
    }

    // Fetch portfolio
    const portfolio = await getWalletBalances(address);

    // Get current prices
    const coinIds = portfolio.tokens.map((t) => {
      const idMap: { [key: string]: string } = {
        ETH: 'ethereum',
        SOL: 'solana',
        USDC: 'usd-coin',
        BTC: 'bitcoin',
      };
      return idMap[t.symbol] || t.symbol.toLowerCase();
    });
    const prices = await getCurrentPrices(coinIds);

    // Calculate indicators for each token
    const indicators: any = {};
    
    for (const token of portfolio.tokens) {
      const coinId =
        token.symbol === 'ETH'
          ? 'ethereum'
          : token.symbol === 'SOL'
          ? 'solana'
          : token.symbol.toLowerCase();
      
      const historicalPrices = await getHistoricalPrices(coinId, 30);
      const priceArray = historicalPrices.map((p) => p.price);

      if (priceArray.length >= 26) {
        indicators[token.symbol.toLowerCase()] = {
          rsi: calculateRSI(priceArray, 14),
          macd: calculateMACD(priceArray),
          bb: calculateBollingerBands(priceArray),
        };
      }
    }

    // Generate AI signals
    const analysis = await generateTradingSignals(portfolio.tokens, indicators);

    return NextResponse.json({
      portfolio,
      prices,
      indicators,
      analysis,
    });
  } catch (error: any) {
    console.error('Portfolio API error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
