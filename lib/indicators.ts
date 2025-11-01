/**
 * Technical Indicators - Pure JavaScript Implementation
 * RSI, MACD, Bollinger Bands
 */

export interface PriceData {
  timestamp: number;
  price: number;
}

export interface RSIResult {
  value: number;
  signal: 'OVERSOLD' | 'OVERBOUGHT' | 'NEUTRAL';
}

export interface MACDResult {
  macd: number;
  signal: number;
  histogram: number;
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export interface BollingerBandsResult {
  upper: number;
  middle: number;
  lower: number;
  position: 'ABOVE_UPPER' | 'BELOW_LOWER' | 'WITHIN_BANDS';
}

/**
 * Calculate RSI (Relative Strength Index)
 * Period: typically 14
 * Oversold: < 30, Overbought: > 70
 */
export function calculateRSI(prices: number[], period: number = 14): RSIResult {
  if (prices.length < period + 1) {
    throw new Error(`Need at least ${period + 1} prices for RSI calculation`);
  }

  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  const gains = changes.map((c) => (c > 0 ? c : 0));
  const losses = changes.map((c) => (c < 0 ? Math.abs(c) : 0));

  // First average
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // Smooth subsequent values
  for (let i = period; i < gains.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i]) / period;
  }

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  let signal: 'OVERSOLD' | 'OVERBOUGHT' | 'NEUTRAL' = 'NEUTRAL';
  if (rsi < 30) signal = 'OVERSOLD';
  if (rsi > 70) signal = 'OVERBOUGHT';

  return { value: Math.round(rsi * 100) / 100, signal };
}

/**
 * Calculate EMA (Exponential Moving Average)
 */
function calculateEMA(prices: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const emas: number[] = [];
  
  // First EMA is SMA
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;
  emas.push(ema);
  
  // Subsequent EMAs
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
    emas.push(ema);
  }
  
  return emas;
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 * Fast: 12, Slow: 26, Signal: 9
 */
export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult {
  if (prices.length < slowPeriod + signalPeriod) {
    throw new Error(`Need at least ${slowPeriod + signalPeriod} prices for MACD`);
  }

  const fastEMA = calculateEMA(prices, fastPeriod);
  const slowEMA = calculateEMA(prices, slowPeriod);

  // MACD line = Fast EMA - Slow EMA
  const macdLine: number[] = [];
  const offset = slowPeriod - fastPeriod;
  for (let i = 0; i < slowEMA.length; i++) {
    macdLine.push(fastEMA[i + offset] - slowEMA[i]);
  }

  // Signal line = 9-period EMA of MACD line
  const signalLine = calculateEMA(macdLine, signalPeriod);

  // Histogram = MACD - Signal
  const latestMACD = macdLine[macdLine.length - 1];
  const latestSignal = signalLine[signalLine.length - 1];
  const histogram = latestMACD - latestSignal;

  // Determine trend
  let trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
  if (macdLine.length >= 2 && signalLine.length >= 2) {
    const prevMACD = macdLine[macdLine.length - 2];
    const prevSignal = signalLine[signalLine.length - 2];
    
    // Bullish crossover: MACD crosses above signal
    if (prevMACD <= prevSignal && latestMACD > latestSignal) {
      trend = 'BULLISH';
    }
    // Bearish crossover: MACD crosses below signal
    else if (prevMACD >= prevSignal && latestMACD < latestSignal) {
      trend = 'BEARISH';
    }
    // Continue trend based on position
    else if (latestMACD > latestSignal && histogram > 0) {
      trend = 'BULLISH';
    } else if (latestMACD < latestSignal && histogram < 0) {
      trend = 'BEARISH';
    }
  }

  return {
    macd: Math.round(latestMACD * 100) / 100,
    signal: Math.round(latestSignal * 100) / 100,
    histogram: Math.round(histogram * 100) / 100,
    trend,
  };
}

/**
 * Calculate Bollinger Bands
 * Period: typically 20, StdDev: typically 2
 */
export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDevMultiplier: number = 2
): BollingerBandsResult {
  if (prices.length < period) {
    throw new Error(`Need at least ${period} prices for Bollinger Bands`);
  }

  // Calculate SMA (middle band)
  const recentPrices = prices.slice(-period);
  const sma = recentPrices.reduce((a, b) => a + b, 0) / period;

  // Calculate standard deviation
  const squaredDiffs = recentPrices.map((price) => Math.pow(price - sma, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
  const stdDev = Math.sqrt(variance);

  // Calculate bands
  const upper = sma + stdDevMultiplier * stdDev;
  const lower = sma - stdDevMultiplier * stdDev;
  const currentPrice = prices[prices.length - 1];

  let position: 'ABOVE_UPPER' | 'BELOW_LOWER' | 'WITHIN_BANDS' = 'WITHIN_BANDS';
  if (currentPrice > upper) position = 'ABOVE_UPPER';
  if (currentPrice < lower) position = 'BELOW_LOWER';

  return {
    upper: Math.round(upper * 100) / 100,
    middle: Math.round(sma * 100) / 100,
    lower: Math.round(lower * 100) / 100,
    position,
  };
}

/**
 * Calculate Simple Moving Average
 */
export function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) {
    throw new Error(`Need at least ${period} prices for SMA`);
  }
  const recentPrices = prices.slice(-period);
  return recentPrices.reduce((a, b) => a + b, 0) / period;
}

/**
 * Calculate volatility (standard deviation of returns)
 */
export function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;
  
  const returns: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }
  
  const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
  const squaredDiffs = returns.map((r) => Math.pow(r - avgReturn, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / returns.length;
  
  return Math.sqrt(variance) * 100; // Return as percentage
}
