import { NextRequest, NextResponse } from 'next/server';
import { executeUniswapSwap, executeJupiterSwap, estimateGas } from '@/lib/swap';
import { sendTradeAlert } from '@/lib/telegram';

export interface TradeRequest {
  chain: 'ethereum' | 'solana';
  action: 'BUY' | 'SELL' | 'SWAP';
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  slippage: number;
  privateKey: string; // In production, use secure key management
  telegramChatId?: string;
}

/**
 * POST /api/trade - Execute trade
 */
export async function POST(req: NextRequest) {
  try {
    const body: TradeRequest = await req.json();

    // Validate request
    if (!body.chain || !body.tokenIn || !body.tokenOut || !body.amountIn) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Rate limiting check (implement Redis or in-memory store)
    // For now, skip rate limiting in this example

    let result;
    
    if (body.chain === 'ethereum') {
      // Estimate gas first
      const gasEstimate = await estimateGas(
        body.privateKey,
        body.tokenOut,
        '0x',
        body.amountIn
      );

      // Execute Uniswap swap
      result = await executeUniswapSwap(
        body.privateKey,
        body.tokenIn,
        body.tokenOut,
        body.amountIn,
        body.slippage
      );
    } else if (body.chain === 'solana') {
      // Execute Jupiter swap
      result = await executeJupiterSwap(
        body.privateKey,
        body.tokenIn,
        body.tokenOut,
        parseFloat(body.amountIn),
        body.slippage
      );
    } else {
      return NextResponse.json(
        { error: 'Unsupported chain' },
        { status: 400 }
      );
    }

    // Send Telegram alert if configured
    if (body.telegramChatId && result.success) {
      await sendTradeAlert(body.telegramChatId, {
        action: body.action,
        token: body.tokenOut,
        amount: parseFloat(body.amountIn),
        price: 0, // Get from swap result
        txHash: result.txHash,
      });
    }

    return NextResponse.json({
      success: result.success,
      txHash: result.txHash,
      error: result.error,
    });
  } catch (error: any) {
    console.error('Trade execution error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/trade/quote - Get swap quote
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const chain = searchParams.get('chain');
    const tokenIn = searchParams.get('tokenIn');
    const tokenOut = searchParams.get('tokenOut');
    const amount = searchParams.get('amount');

    if (!chain || !tokenIn || !tokenOut || !amount) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // Get quote (implement using swap.ts functions)
    const quote = {
      inputToken: tokenIn,
      outputToken: tokenOut,
      inputAmount: amount,
      outputAmount: '0', // Calculate from swap
      priceImpact: 0.15,
      gasEstimate: '0.003',
    };

    return NextResponse.json(quote);
  } catch (error: any) {
    console.error('Quote error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
