'use client';

import { useState, useEffect } from 'react';
import { AISignal } from '@/lib/aiEngine';
import { SwapQuote } from '@/lib/swap';

interface TradeModalProps {
  signal: AISignal;
  onClose: () => void;
  onConfirm: (signal: AISignal, slippage: number) => void;
}

export default function TradeModal({ signal, onClose, onConfirm }: TradeModalProps) {
  const [slippage, setSlippage] = useState(0.5);
  const [quote, setQuote] = useState<SwapQuote | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch quote (mock for now)
    setQuote({
      inputToken: signal.token,
      outputToken: signal.action === 'BUY' ? 'USDC' : signal.token,
      inputAmount: signal.percentage?.toString() || '0',
      outputAmount: '0',
      priceImpact: 0.15,
      gasEstimate: '0.003',
      route: [],
    });
  }, [signal]);

  const handleConfirm = () => {
    setLoading(true);
    onConfirm(signal, slippage);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="bg-cyber-card rounded-2xl p-8 max-w-lg w-full neon-border animate-pulse-glow">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold neon-text">Confirm Trade</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-3xl"
          >
            ?
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-cyber-dark p-4 rounded-xl">
            <p className="text-gray-400 text-sm mb-1">Action</p>
            <p className="text-2xl font-bold">{signal.action} {signal.token}</p>
          </div>

          {signal.percentage && (
            <div className="bg-cyber-dark p-4 rounded-xl">
              <p className="text-gray-400 text-sm mb-1">Amount</p>
              <p className="text-2xl font-bold">{signal.percentage}% of holdings</p>
            </div>
          )}

          <div className="bg-cyber-dark p-4 rounded-xl">
            <p className="text-gray-400 text-sm mb-1">Confidence</p>
            <p className="text-2xl font-bold text-neon-green">{signal.confidence}%</p>
          </div>

          {quote && (
            <>
              <div className="bg-cyber-dark p-4 rounded-xl">
                <p className="text-gray-400 text-sm mb-1">Price Impact</p>
                <p className="text-xl font-bold">{quote.priceImpact.toFixed(2)}%</p>
              </div>

              <div className="bg-cyber-dark p-4 rounded-xl">
                <p className="text-gray-400 text-sm mb-1">Estimated Gas</p>
                <p className="text-xl font-bold">{quote.gasEstimate} ETH</p>
              </div>
            </>
          )}

          <div className="bg-cyber-dark p-4 rounded-xl">
            <label className="text-gray-400 text-sm mb-2 block">
              Slippage Tolerance
            </label>
            <div className="flex space-x-2">
              {[0.1, 0.5, 1.0, 3.0].map((value) => (
                <button
                  key={value}
                  onClick={() => setSlippage(value)}
                  className={`flex-1 py-2 rounded-lg font-bold transition-all ${
                    slippage === value
                      ? 'bg-neon-purple text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {value}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-yellow-900 border-2 border-yellow-600 rounded-xl p-4 mb-6">
          <p className="text-yellow-200 text-sm">
            ?? <strong>Risk Disclaimer:</strong> Trading cryptocurrencies carries risk. You may lose money. This is not financial advice.
          </p>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-xl transition-all"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 bg-neon-green hover:bg-green-500 text-black font-bold py-3 px-6 rounded-xl transition-all glow-green"
            disabled={loading}
          >
            {loading ? 'Executing...' : '? Confirm Trade'}
          </button>
        </div>
      </div>
    </div>
  );
}
