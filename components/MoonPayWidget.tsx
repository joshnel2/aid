'use client';

import { useState } from 'react';
import { getMoonPayWidgetUrl } from '@/lib/moonpay';

interface MoonPayWidgetProps {
  walletAddress: string;
  currency: 'eth' | 'sol' | 'usdc' | 'usdc_sol';
}

export default function MoonPayWidget({ walletAddress, currency }: MoonPayWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState('100');

  const apiKey = process.env.NEXT_PUBLIC_MOONPAY_KEY || 'pk_test_123';

  const widgetUrl = getMoonPayWidgetUrl({
    apiKey,
    walletAddress,
    currencyCode: currency,
    baseCurrencyAmount: amount,
    colorCode: '9D4EDD',
  });

  const currencyNames: { [key: string]: string } = {
    eth: 'Ethereum',
    sol: 'Solana',
    usdc: 'USDC (Ethereum)',
    usdc_sol: 'USDC (Solana)',
  };

  return (
    <div className="bg-cyber-card rounded-2xl p-6 neon-border">
      <h3 className="text-2xl font-bold mb-4 neon-text">Buy Crypto with Fiat</h3>
      
      <div className="mb-4">
        <label className="block text-gray-400 text-sm mb-2">Amount (USD)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="50"
          max="10000"
          className="w-full bg-cyber-dark text-white text-2xl p-4 rounded-xl border-2 border-gray-600 focus:border-neon-purple outline-none"
        />
        <p className="text-gray-400 text-sm mt-2">Min: $50 | Max: $10,000</p>
      </div>

      <div className="bg-cyber-dark p-4 rounded-xl mb-4">
        <p className="text-gray-400 text-sm mb-1">You're buying</p>
        <p className="text-xl font-bold">{currencyNames[currency]}</p>
      </div>

      <button
        onClick={() => setIsOpen(true)}
        className="w-full bg-neon-green hover:bg-green-500 text-black font-bold py-4 px-6 rounded-xl transition-all duration-300 glow-green"
      >
        ?? Buy with MoonPay
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="bg-cyber-card rounded-2xl p-4 max-w-4xl w-full h-[90vh] relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg z-10"
            >
              Close
            </button>
            
            <iframe
              src={widgetUrl}
              className="w-full h-full rounded-xl"
              allow="accelerometer; autoplay; camera; gyroscope; payment"
            />
          </div>
        </div>
      )}
    </div>
  );
}
