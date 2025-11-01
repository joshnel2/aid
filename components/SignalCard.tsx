'use client';

import { AISignal } from '@/lib/aiEngine';

interface SignalCardProps {
  signal: AISignal;
  onExecute: (signal: AISignal) => void;
}

export default function SignalCard({ signal, onExecute }: SignalCardProps) {
  const getActionColor = (action: string) => {
    switch (action) {
      case 'BUY':
        return 'bg-green-600 border-green-400';
      case 'SELL':
        return 'bg-red-600 border-red-400';
      case 'HOLD':
        return 'bg-gray-600 border-gray-400';
      case 'DCA':
        return 'bg-blue-600 border-blue-400';
      case 'GRID':
        return 'bg-purple-600 border-purple-400';
      default:
        return 'bg-gray-600 border-gray-400';
    }
  };

  const getActionEmoji = (action: string) => {
    switch (action) {
      case 'BUY':
        return '??';
      case 'SELL':
        return '??';
      case 'HOLD':
        return '?';
      case 'DCA':
        return '??';
      case 'GRID':
        return '??';
      default:
        return '??';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-400';
    if (confidence >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-cyber-card rounded-2xl p-6 border-2 border-neon-purple hover:shadow-2xl transition-all duration-300 animate-pulse-glow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-3xl">{getActionEmoji(signal.action)}</span>
            <h3 className="text-2xl font-bold">{signal.token}</h3>
          </div>
          <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold ${getActionColor(signal.action)}`}>
            {signal.action}
            {signal.percentage && ` ${signal.percentage}%`}
          </div>
        </div>

        <div className="text-right">
          <p className="text-gray-400 text-sm">Confidence</p>
          <p className={`text-3xl font-bold ${getConfidenceColor(signal.confidence)}`}>
            {signal.confidence}%
          </p>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-gray-300 leading-relaxed">{signal.reasoning}</p>
      </div>

      {(signal.targetPrice || signal.stopLoss || signal.takeProfit) && (
        <div className="grid grid-cols-3 gap-3 mb-4 text-sm">
          {signal.targetPrice && (
            <div className="bg-cyber-dark p-3 rounded-lg">
              <p className="text-gray-400">Target</p>
              <p className="text-neon-green font-bold">${signal.targetPrice.toFixed(2)}</p>
            </div>
          )}
          {signal.stopLoss && (
            <div className="bg-cyber-dark p-3 rounded-lg">
              <p className="text-gray-400">Stop Loss</p>
              <p className="text-red-400 font-bold">${signal.stopLoss.toFixed(2)}</p>
            </div>
          )}
          {signal.takeProfit && (
            <div className="bg-cyber-dark p-3 rounded-lg">
              <p className="text-gray-400">Take Profit</p>
              <p className="text-green-400 font-bold">${signal.takeProfit.toFixed(2)}</p>
            </div>
          )}
        </div>
      )}

      {signal.action !== 'HOLD' && (
        <button
          onClick={() => onExecute(signal)}
          className="w-full bg-neon-purple hover:bg-purple-600 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 glow"
        >
          ? Execute Trade
        </button>
      )}
    </div>
  );
}
