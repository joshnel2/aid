import Dexie, { Table } from 'dexie';

export interface Trade {
  id?: number;
  timestamp: number;
  action: 'BUY' | 'SELL' | 'SWAP';
  tokenIn: string;
  tokenOut: string;
  amountIn: number;
  amountOut: number;
  priceIn: number;
  priceOut: number;
  txHash: string;
  gasUsed: string;
  profitLoss?: number;
  profitLossPercentage?: number;
  chain: 'ethereum' | 'solana';
  status: 'pending' | 'completed' | 'failed';
}

export interface WalletData {
  id?: number;
  address: string;
  chain: 'ethereum' | 'solana';
  encryptedMnemonic?: string;
  createdAt: number;
  lastSynced?: number;
}

export interface UserSettings {
  id?: number;
  telegramChatId?: string;
  telegramNotifications: boolean;
  autoTradingEnabled: boolean;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  slippageTolerance: number;
  maxTradesPerDay: number;
  stripeSubscriptionId?: string;
  subscriptionActive: boolean;
  trialEndsAt?: number;
}

export interface PortfolioSnapshot {
  id?: number;
  timestamp: number;
  totalValue: number;
  tokens: Array<{
    symbol: string;
    amount: number;
    value: number;
  }>;
}

/**
 * IndexedDB Database
 */
class BossWalletDB extends Dexie {
  trades!: Table<Trade, number>;
  wallets!: Table<WalletData, number>;
  settings!: Table<UserSettings, number>;
  portfolio!: Table<PortfolioSnapshot, number>;

  constructor() {
    super('BossWalletDB');
    
    this.version(1).stores({
      trades: '++id, timestamp, action, tokenIn, tokenOut, chain, status',
      wallets: '++id, address, chain, createdAt',
      settings: '++id, telegramChatId, subscriptionActive',
      portfolio: '++id, timestamp',
    });
  }
}

export const db = new BossWalletDB();

/**
 * Trade operations
 */
export async function saveTrade(trade: Trade): Promise<number> {
  return await db.trades.add(trade);
}

export async function getTrades(limit: number = 50): Promise<Trade[]> {
  return await db.trades.orderBy('timestamp').reverse().limit(limit).toArray();
}

export async function getTradesByToken(token: string): Promise<Trade[]> {
  return await db.trades
    .where('tokenIn')
    .equals(token)
    .or('tokenOut')
    .equals(token)
    .toArray();
}

export async function updateTradeStatus(
  id: number,
  status: 'completed' | 'failed',
  txHash?: string
): Promise<void> {
  await db.trades.update(id, { status, txHash });
}

/**
 * Wallet operations
 */
export async function saveWallet(wallet: WalletData): Promise<number> {
  return await db.wallets.add(wallet);
}

export async function getWallets(): Promise<WalletData[]> {
  return await db.wallets.toArray();
}

export async function getWalletByAddress(address: string): Promise<WalletData | undefined> {
  return await db.wallets.where('address').equals(address).first();
}

/**
 * Settings operations
 */
export async function saveSettings(settings: UserSettings): Promise<number> {
  const existing = await db.settings.toArray();
  if (existing.length > 0) {
    await db.settings.update(existing[0].id!, settings);
    return existing[0].id!;
  }
  return await db.settings.add(settings);
}

export async function getSettings(): Promise<UserSettings | undefined> {
  const settings = await db.settings.toArray();
  return settings[0];
}

export async function updateSettings(updates: Partial<UserSettings>): Promise<void> {
  const existing = await db.settings.toArray();
  if (existing.length > 0) {
    await db.settings.update(existing[0].id!, updates);
  }
}

/**
 * Portfolio operations
 */
export async function savePortfolioSnapshot(
  snapshot: PortfolioSnapshot
): Promise<number> {
  return await db.portfolio.add(snapshot);
}

export async function getPortfolioHistory(days: number = 30): Promise<PortfolioSnapshot[]> {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return await db.portfolio.where('timestamp').above(cutoff).toArray();
}

/**
 * Calculate P&L
 */
export async function calculateProfitLoss(): Promise<{
  totalProfit: number;
  totalProfitPercentage: number;
  winRate: number;
}> {
  const trades = await getTrades();
  const completedTrades = trades.filter((t) => t.status === 'completed');

  let totalProfit = 0;
  let wins = 0;

  completedTrades.forEach((trade) => {
    if (trade.profitLoss) {
      totalProfit += trade.profitLoss;
      if (trade.profitLoss > 0) wins++;
    }
  });

  const winRate = completedTrades.length > 0 ? (wins / completedTrades.length) * 100 : 0;

  // Calculate total profit percentage
  const initialInvestment = completedTrades.reduce(
    (sum, t) => sum + t.amountIn * t.priceIn,
    0
  );
  const totalProfitPercentage =
    initialInvestment > 0 ? (totalProfit / initialInvestment) * 100 : 0;

  return {
    totalProfit,
    totalProfitPercentage,
    winRate,
  };
}

/**
 * Clear all data (for testing/reset)
 */
export async function clearAllData(): Promise<void> {
  await db.trades.clear();
  await db.wallets.clear();
  await db.settings.clear();
  await db.portfolio.clear();
}
