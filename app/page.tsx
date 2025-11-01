'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleGetStarted = async () => {
    setIsLoading(true);
    
    // Check if wallet exists in storage
    const hasWallet = localStorage.getItem('boss_wallet_created');
    
    if (hasWallet) {
      router.push('/dashboard');
    } else {
      router.push('/wallet');
    }
  };

  const handleSubscribe = async () => {
    try {
      const response = await fetch(`/api/stripe/checkout?wallet=pending`);
      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Error creating checkout session. Please try again.');
    }
  };

  useEffect(() => {
    // Celebrate on load
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#9D4EDD', '#00FF41'],
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-6xl md:text-8xl font-bold mb-6 neon-text animate-pulse-glow">
            BOSS WALLET
          </h1>
          
          <p className="text-3xl md:text-4xl mb-4 text-neon-green font-bold">
            AI-Powered Crypto Trading
          </p>
          
          <p className="text-xl md:text-2xl mb-12 text-gray-300 max-w-3xl mx-auto">
            Your personal AI trader. Creates wallets, analyzes markets, executes trades automatically.
            <br />
            <span className="text-neon-purple font-bold">$299/month</span> ? 3-Day Free Trial
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <button
              onClick={handleGetStarted}
              disabled={isLoading}
              className="bg-neon-green hover:bg-green-500 text-black text-xl font-bold py-6 px-12 rounded-2xl transition-all duration-300 glow-green"
            >
              ?? Start Free Trial
            </button>
            
            <button
              onClick={handleSubscribe}
              className="bg-neon-purple hover:bg-purple-600 text-white text-xl font-bold py-6 px-12 rounded-2xl transition-all duration-300 glow"
            >
              ?? Subscribe Now
            </button>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="bg-cyber-card p-8 rounded-2xl neon-border">
              <div className="text-5xl mb-4">??</div>
              <h3 className="text-2xl font-bold mb-3 neon-text">AI Trading</h3>
              <p className="text-gray-300">
                Advanced algorithms analyze RSI, MACD, Bollinger Bands. Execute trades 24/7.
              </p>
            </div>

            <div className="bg-cyber-card p-8 rounded-2xl neon-border">
              <div className="text-5xl mb-4">??</div>
              <h3 className="text-2xl font-bold mb-3 neon-text">Fiat On-Ramp</h3>
              <p className="text-gray-300">
                Buy crypto instantly with credit card via MoonPay. ETH, SOL, USDC.
              </p>
            </div>

            <div className="bg-cyber-card p-8 rounded-2xl neon-border">
              <div className="text-5xl mb-4">??</div>
              <h3 className="text-2xl font-bold mb-3 neon-text">Mobile App</h3>
              <p className="text-gray-300">
                PWA + iOS/Android app. Trade anywhere, anytime. Telegram alerts.
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
            <div>
              <p className="text-4xl font-bold text-neon-green">10+</p>
              <p className="text-gray-400">Indicators</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-neon-green">24/7</p>
              <p className="text-gray-400">Auto Trading</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-neon-green">2</p>
              <p className="text-gray-400">Chains Supported</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-cyber-card">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-5xl font-bold mb-12 text-center neon-text">
            How It Works
          </h2>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-6">
              <div className="bg-neon-purple text-white font-bold text-2xl w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                1
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">Create Wallet</h3>
                <p className="text-gray-300 text-lg">
                  Generate secure wallet with 12-word recovery phrase. Supports Ethereum & Solana.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="bg-neon-purple text-white font-bold text-2xl w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                2
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">Fund Wallet</h3>
                <p className="text-gray-300 text-lg">
                  Buy crypto with fiat via MoonPay. $50-$10,000. Instant deposits.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="bg-neon-purple text-white font-bold text-2xl w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                3
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">AI Analyzes</h3>
                <p className="text-gray-300 text-lg">
                  Real-time portfolio scanning. RSI, MACD, Bollinger Bands calculations. Grok AI generates signals.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-6">
              <div className="bg-neon-green text-black font-bold text-2xl w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                4
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">Execute Trades</h3>
                <p className="text-gray-300 text-lg">
                  One-click execution on Uniswap (ETH) or Jupiter (SOL). Telegram alerts on every trade.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-12 px-4 bg-red-900 border-t-4 border-red-500">
        <div className="max-w-5xl mx-auto text-center">
          <h3 className="text-2xl font-bold mb-4">?? Risk Disclaimer</h3>
          <p className="text-red-100 text-lg">
            Cryptocurrency trading carries significant risk. You may lose all your invested capital.
            BOSS WALLET is not financial advice. Trade responsibly and only invest what you can afford to lose.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 text-center text-gray-400">
        <p>? 2024 BOSS WALLET. All rights reserved.</p>
        <p className="mt-2">Built with Next.js ? Vercel ? Capacitor</p>
      </footer>
    </div>
  );
}
