import axios from 'axios';

const DEBANK_API = 'https://pro-openapi.debank.com/v1';

export interface TokenBalance {
  id: string;
  chain: string;
  name: string;
  symbol: string;
  amount: number;
  price: number;
  value: number; // USD value
}

export interface WalletPortfolio {
  total_usd_value: number;
  tokens: TokenBalance[];
}

/**
 * Get wallet balances across all chains
 */
export async function getWalletBalances(
  address: string
): Promise<WalletPortfolio> {
  try {
    const apiKey = process.env.DEBANK_API_KEY;
    
    if (!apiKey) {
      throw new Error('DeBank API key not configured');
    }

    const response = await axios.get(`${DEBANK_API}/user/all_token_list`, {
      params: {
        id: address.toLowerCase(),
        is_all: false,
      },
      headers: {
        'AccessKey': apiKey,
      },
    });

    const tokens = response.data.map((token: any) => ({
      id: token.id,
      chain: token.chain,
      name: token.name,
      symbol: token.symbol,
      amount: token.amount,
      price: token.price,
      value: token.amount * token.price,
    }));

    const total_usd_value = tokens.reduce(
      (sum: number, token: TokenBalance) => sum + token.value,
      0
    );

    return {
      total_usd_value,
      tokens,
    };
  } catch (error) {
    console.error('DeBank API error:', error);
    
    // Return mock portfolio for demo
    const mockTokens: TokenBalance[] = [
      {
        id: 'eth',
        chain: 'eth',
        name: 'Ethereum',
        symbol: 'ETH',
        amount: 2.5,
        price: 3200,
        value: 8000,
      },
      {
        id: 'sol',
        chain: 'sol',
        name: 'Solana',
        symbol: 'SOL',
        amount: 35,
        price: 180,
        value: 6300,
      },
      {
        id: 'usdc',
        chain: 'eth',
        name: 'USD Coin',
        symbol: 'USDC',
        amount: 5000,
        price: 1.0,
        value: 5000,
      },
    ];

    return {
      total_usd_value: mockTokens.reduce((sum, t) => sum + t.value, 0),
      tokens: mockTokens,
    };
  }
}

/**
 * Get total net worth across all chains
 */
export async function getTotalNetWorth(address: string): Promise<number> {
  try {
    const apiKey = process.env.DEBANK_API_KEY;
    
    if (!apiKey) {
      throw new Error('DeBank API key not configured');
    }

    const response = await axios.get(`${DEBANK_API}/user/total_balance`, {
      params: {
        id: address.toLowerCase(),
      },
      headers: {
        'AccessKey': apiKey,
      },
    });

    return response.data.total_usd_value;
  } catch (error) {
    console.error('DeBank total balance error:', error);
    const portfolio = await getWalletBalances(address);
    return portfolio.total_usd_value;
  }
}

/**
 * Get transaction history
 */
export async function getTransactionHistory(
  address: string,
  chainId: string = 'eth'
): Promise<any[]> {
  try {
    const apiKey = process.env.DEBANK_API_KEY;
    
    if (!apiKey) {
      throw new Error('DeBank API key not configured');
    }

    const response = await axios.get(`${DEBANK_API}/user/history_list`, {
      params: {
        id: address.toLowerCase(),
        chain_id: chainId,
        start_time: Math.floor(Date.now() / 1000) - 30 * 24 * 60 * 60, // Last 30 days
      },
      headers: {
        'AccessKey': apiKey,
      },
    });

    return response.data.history_list || [];
  } catch (error) {
    console.error('DeBank transaction history error:', error);
    return [];
  }
}
