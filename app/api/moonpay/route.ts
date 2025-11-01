import { NextRequest, NextResponse } from 'next/server';
import { verifyMoonPayWebhook, parseMoonPayWebhook } from '@/lib/moonpay';

/**
 * POST /api/moonpay - MoonPay webhook handler
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('moonpay-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const isValid = verifyMoonPayWebhook(signature, body);
    
    if (!isValid) {
      console.error('Invalid MoonPay webhook signature');
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const payload = JSON.parse(body);
    const transaction = parseMoonPayWebhook(payload);

    console.log('MoonPay transaction:', transaction);

    // Handle different transaction statuses
    switch (transaction.status) {
      case 'completed':
        console.log(
          `Deposit completed: ${transaction.cryptoAmount} ${transaction.cryptoCurrency} to ${transaction.walletAddress}`
        );
        
        // Trigger AI scan after deposit
        // This would call your AI engine to analyze the new portfolio
        await triggerAIAnalysis(transaction.walletAddress);
        break;

      case 'failed':
        console.log(`Transaction ${transaction.id} failed`);
        // Notify user
        break;

      case 'pending':
      case 'waitingAuthorization':
        console.log(`Transaction ${transaction.id} pending`);
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('MoonPay webhook error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

/**
 * Trigger AI analysis after deposit
 */
async function triggerAIAnalysis(walletAddress: string) {
  try {
    // In production, this would:
    // 1. Fetch updated portfolio from DeBank
    // 2. Get historical prices from CoinGecko
    // 3. Calculate indicators
    // 4. Generate AI signals
    // 5. Send notifications
    
    console.log(`Triggering AI analysis for wallet: ${walletAddress}`);
    
    // Implementation would go here
    // For now, just log
  } catch (error) {
    console.error('AI analysis trigger error:', error);
  }
}
