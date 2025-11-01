import axios from 'axios';

const TELEGRAM_API = 'https://api.telegram.org/bot';

export interface TelegramMessage {
  text: string;
  parseMode?: 'Markdown' | 'HTML';
  disableWebPagePreview?: boolean;
}

/**
 * Send message to Telegram user
 */
export async function sendTelegramMessage(
  chatId: string,
  message: TelegramMessage
): Promise<boolean> {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    
    if (!botToken) {
      console.warn('Telegram bot token not configured');
      return false;
    }

    const response = await axios.post(
      `${TELEGRAM_API}${botToken}/sendMessage`,
      {
        chat_id: chatId,
        text: message.text,
        parse_mode: message.parseMode || 'Markdown',
        disable_web_page_preview: message.disableWebPagePreview || false,
      }
    );

    return response.data.ok;
  } catch (error) {
    console.error('Telegram send message error:', error);
    return false;
  }
}

/**
 * Send trade alert to Telegram
 */
export async function sendTradeAlert(
  chatId: string,
  trade: {
    action: 'BUY' | 'SELL' | 'SWAP';
    token: string;
    amount: number;
    price: number;
    txHash: string;
    profitLoss?: number;
    profitLossPercentage?: number;
  }
): Promise<boolean> {
  const emoji = trade.action === 'BUY' ? '??' : trade.action === 'SELL' ? '??' : '??';
  const plEmoji = (trade.profitLossPercentage || 0) >= 0 ? '??' : '??';
  
  const message = `${emoji} *BOSS WALLET TRADE EXECUTED*

*Action:* ${trade.action}
*Token:* ${trade.token}
*Amount:* ${trade.amount.toFixed(6)}
*Price:* $${trade.price.toFixed(2)}
${
  trade.profitLoss
    ? `*P&L:* ${plEmoji} ${trade.profitLoss >= 0 ? '+' : ''}$${trade.profitLoss.toFixed(2)} (${trade.profitLossPercentage?.toFixed(2)}%)`
    : ''
}

[View Transaction](https://etherscan.io/tx/${trade.txHash})

?? _Powered by BOSS WALLET AI_`;

  return sendTelegramMessage(chatId, {
    text: message,
    parseMode: 'Markdown',
    disableWebPagePreview: false,
  });
}

/**
 * Send portfolio update to Telegram
 */
export async function sendPortfolioUpdate(
  chatId: string,
  portfolio: {
    totalValue: number;
    change24h: number;
    topGainer?: { token: string; change: number };
    topLoser?: { token: string; change: number };
  }
): Promise<boolean> {
  const emoji = portfolio.change24h >= 0 ? '??' : '??';
  
  const message = `${emoji} *DAILY PORTFOLIO UPDATE*

*Total Value:* $${portfolio.totalValue.toFixed(2)}
*24h Change:* ${portfolio.change24h >= 0 ? '+' : ''}${portfolio.change24h.toFixed(2)}%

${
  portfolio.topGainer
    ? `?? *Top Gainer:* ${portfolio.topGainer.token} (+${portfolio.topGainer.change.toFixed(2)}%)\n`
    : ''
}${
  portfolio.topLoser
    ? `?? *Top Loser:* ${portfolio.topLoser.token} (${portfolio.topLoser.change.toFixed(2)}%)\n`
    : ''
}

?? _Powered by BOSS WALLET AI_`;

  return sendTelegramMessage(chatId, {
    text: message,
    parseMode: 'Markdown',
  });
}

/**
 * Send AI signal alert
 */
export async function sendSignalAlert(
  chatId: string,
  signal: {
    action: string;
    token: string;
    confidence: number;
    reasoning: string;
  }
): Promise<boolean> {
  const emoji =
    signal.action === 'BUY'
      ? '??'
      : signal.action === 'SELL'
      ? '?'
      : '??';
  
  const message = `${emoji} *NEW AI SIGNAL*

*Action:* ${signal.action}
*Token:* ${signal.token}
*Confidence:* ${signal.confidence}%

*Analysis:*
${signal.reasoning}

?? _BOSS WALLET AI recommends reviewing this signal_`;

  return sendTelegramMessage(chatId, {
    text: message,
    parseMode: 'Markdown',
  });
}

/**
 * Verify Telegram bot setup
 */
export async function verifyTelegramBot(): Promise<{
  valid: boolean;
  botUsername?: string;
}> {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    
    if (!botToken) {
      return { valid: false };
    }

    const response = await axios.get(`${TELEGRAM_API}${botToken}/getMe`);
    
    return {
      valid: response.data.ok,
      botUsername: response.data.result.username,
    };
  } catch (error) {
    console.error('Telegram bot verification error:', error);
    return { valid: false };
  }
}
