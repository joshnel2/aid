import axios from 'axios';
import { TokenBalance } from './debank';
import { RSIResult, MACDResult, BollingerBandsResult } from './indicators';

export interface AISignal {
  action: 'BUY' | 'SELL' | 'HOLD' | 'DCA' | 'GRID';
  token: string;
  percentage?: number;
  confidence: number; // 0-100
  reasoning: string;
  targetPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface PortfolioAnalysis {
  signals: AISignal[];
  marketSentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  summary: string;
}

/**
 * Generate AI trading signals using Grok API
 */
export async function generateTradingSignals(
  portfolio: TokenBalance[],
  indicators: {
    [token: string]: {
      rsi: RSIResult;
      macd: MACDResult;
      bb: BollingerBandsResult;
    };
  }
): Promise<PortfolioAnalysis> {
  const apiKey = process.env.GROK_API_KEY;

  // Build portfolio summary
  const totalValue = portfolio.reduce((sum, token) => sum + token.value, 0);
  const portfolioSummary = portfolio
    .map((token) => {
      const percentage = ((token.value / totalValue) * 100).toFixed(1);
      const tokenIndicators = indicators[token.symbol.toLowerCase()];
      return `${token.symbol}: $${token.price.toFixed(2)} (${percentage}% of portfolio, ${token.amount.toFixed(4)} tokens, $${token.value.toFixed(2)})${
        tokenIndicators
          ? ` | RSI: ${tokenIndicators.rsi.value} (${tokenIndicators.rsi.signal}), MACD: ${tokenIndicators.macd.trend}, BB: ${tokenIndicators.bb.position}`
          : ''
      }`;
    })
    .join('\n');

  const prompt = `You are a professional crypto trading AI for BOSS WALLET. Analyze this portfolio and provide trading recommendations.

PORTFOLIO:
Total Value: $${totalValue.toFixed(2)}
${portfolioSummary}

TASK:
1. Identify the best trading opportunities (BUY/SELL/HOLD)
2. Consider RSI (oversold <30, overbought >70)
3. Consider MACD trends (bullish crossover, bearish crossover)
4. Consider Bollinger Bands (price touching bands)
5. Provide confidence score (0-100%) for each signal
6. Suggest specific actions (% to buy/sell)

Respond in JSON format:
{
  "signals": [
    {
      "action": "BUY" | "SELL" | "HOLD" | "DCA" | "GRID",
      "token": "ETH",
      "percentage": 15,
      "confidence": 75,
      "reasoning": "RSI oversold at 28, MACD bullish crossover",
      "targetPrice": 3500,
      "stopLoss": 3000
    }
  ],
  "marketSentiment": "BULLISH" | "BEARISH" | "NEUTRAL",
  "riskLevel": "LOW" | "MEDIUM" | "HIGH",
  "summary": "Market showing bullish signals..."
}`;

  try {
    if (!apiKey) {
      // Mock AI response when no API key
      return generateMockSignals(portfolio, indicators);
    }

    const response = await axios.post(
      'https://api.x.ai/v1/chat/completions',
      {
        model: 'grok-beta',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional crypto trading advisor. Always respond in valid JSON format.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    const content = response.data.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      return analysis;
    }

    return generateMockSignals(portfolio, indicators);
  } catch (error) {
    console.error('Grok API error:', error);
    return generateMockSignals(portfolio, indicators);
  }
}

/**
 * Generate mock signals based on indicators (fallback)
 */
function generateMockSignals(
  portfolio: TokenBalance[],
  indicators: {
    [token: string]: {
      rsi: RSIResult;
      macd: MACDResult;
      bb: BollingerBandsResult;
    };
  }
): PortfolioAnalysis {
  const signals: AISignal[] = [];
  let bullishCount = 0;
  let bearishCount = 0;

  portfolio.forEach((token) => {
    const tokenIndicators = indicators[token.symbol.toLowerCase()];
    if (!tokenIndicators) return;

    const { rsi, macd, bb } = tokenIndicators;

    // Buy signal: RSI oversold + MACD bullish
    if (rsi.signal === 'OVERSOLD' && macd.trend === 'BULLISH') {
      signals.push({
        action: 'BUY',
        token: token.symbol,
        percentage: 10 + Math.floor(Math.random() * 10),
        confidence: 75 + Math.floor(Math.random() * 20),
        reasoning: `${token.symbol} is oversold (RSI ${rsi.value}) with bullish MACD crossover. Strong buy opportunity.`,
        targetPrice: token.price * 1.15,
        stopLoss: token.price * 0.95,
      });
      bullishCount++;
    }
    // Sell signal: RSI overbought + MACD bearish
    else if (rsi.signal === 'OVERBOUGHT' && macd.trend === 'BEARISH') {
      signals.push({
        action: 'SELL',
        token: token.symbol,
        percentage: 20 + Math.floor(Math.random() * 10),
        confidence: 70 + Math.floor(Math.random() * 20),
        reasoning: `${token.symbol} is overbought (RSI ${rsi.value}) with bearish MACD. Take profits.`,
        targetPrice: token.price * 0.9,
      });
      bearishCount++;
    }
    // DCA signal: Price at lower Bollinger Band
    else if (bb.position === 'BELOW_LOWER') {
      signals.push({
        action: 'DCA',
        token: token.symbol,
        percentage: 5,
        confidence: 65 + Math.floor(Math.random() * 15),
        reasoning: `${token.symbol} trading below lower Bollinger Band ($${bb.lower}). Good DCA entry point.`,
        targetPrice: bb.middle,
      });
      bullishCount++;
    }
    // Hold signal
    else {
      signals.push({
        action: 'HOLD',
        token: token.symbol,
        confidence: 60 + Math.floor(Math.random() * 20),
        reasoning: `${token.symbol} showing neutral signals. RSI ${rsi.value}, MACD ${macd.trend}. Hold position.`,
      });
    }
  });

  const marketSentiment =
    bullishCount > bearishCount
      ? 'BULLISH'
      : bearishCount > bullishCount
      ? 'BEARISH'
      : 'NEUTRAL';

  const riskLevel =
    signals.filter((s) => s.confidence > 80).length > signals.length / 2
      ? 'LOW'
      : signals.filter((s) => s.confidence < 60).length > signals.length / 2
      ? 'HIGH'
      : 'MEDIUM';

  return {
    signals,
    marketSentiment,
    riskLevel,
    summary: `Market sentiment is ${marketSentiment}. Identified ${signals.filter((s) => s.action === 'BUY').length} buy opportunities and ${signals.filter((s) => s.action === 'SELL').length} sell signals. Risk level: ${riskLevel}.`,
  };
}

/**
 * Backtest strategy over historical data
 */
export async function backtestStrategy(
  initialCapital: number,
  trades: Array<{ action: 'BUY' | 'SELL'; amount: number; price: number }>,
  currentPrice: number
): Promise<{
  finalValue: number;
  profit: number;
  profitPercentage: number;
  winRate: number;
}> {
  let capital = initialCapital;
  let holdings = 0;
  let wins = 0;
  let totalTrades = 0;

  trades.forEach((trade) => {
    if (trade.action === 'BUY' && capital >= trade.amount * trade.price) {
      holdings += trade.amount;
      capital -= trade.amount * trade.price;
      totalTrades++;
    } else if (trade.action === 'SELL' && holdings >= trade.amount) {
      const soldValue = trade.amount * trade.price;
      const boughtValue = trade.amount * (initialCapital / holdings);
      if (soldValue > boughtValue) wins++;
      holdings -= trade.amount;
      capital += soldValue;
      totalTrades++;
    }
  });

  const finalValue = capital + holdings * currentPrice;
  const profit = finalValue - initialCapital;
  const profitPercentage = (profit / initialCapital) * 100;
  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;

  return {
    finalValue,
    profit,
    profitPercentage,
    winRate,
  };
}
