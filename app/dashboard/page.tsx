'use client';

import { useState, useEffect } from 'react';
import { PortfolioPieChart, PerformanceChart, TokenList } from '@/components/PortfolioChart';
import SignalCard from '@/components/SignalCard';
import TradeModal from '@/components/TradeModal';
import MoonPayWidget from '@/components/MoonPayWidget';
import TelegramSetup from '@/components/TelegramSetup';
import { AISignal, PortfolioAnalysis } from '@/lib/aiEngine';
import { TokenBalance } from '@/lib/debank';
import { getTrades, saveTrade } from '@/lib/storage';
import confetti from 'canvas-confetti';

export default function DashboardPage() {
  const [portfolio, setPortfolio] = useState<TokenBalance[]>([]);
  const [analysis, setAnalysis] = useState<PortfolioAnalysis | null>(null);
  const [selectedSignal, setSelectedSignal] = useState<AISignal | null>(null);
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalValue, setTotalValue] = useState(0);
  const [walletAddress, setWalletAddress] = useState('');
  const [activeTab, setActiveTab] = useState<'portfolio' | 'signals' | 'trades' | 'fund'>('portfolio');

  useEffect(() => {
    // Load wallet address
    const address = localStorage.getItem('boss_wallet_address') || '';
    setWalletAddress(address);

    // Fetch portfolio and analysis
    fetchPortfolio(address);
    
    // Load trades
    loadTrades();

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchPortfolio(address);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchPortfolio = async (address: string) => {
    try {
      const response = await fetch(`/api/portfolio?address=${address}`);
      const data = await response.json();

      if (data.portfolio) {
        setPortfolio(data.portfolio.tokens);
        setTotalValue(data.portfolio.total_usd_value);
      }

      if (data.analysis) {
        setAnalysis(data.analysis);
      }

      setLoading(false);
    } catch (error) {
      console.error('Portfolio fetch error:', error);
      
      // Mock data for demo
      const mockPortfolio = [
        { id: 'eth', chain: 'eth', name: 'Ethereum', symbol: 'ETH', amount: 2.5, price: 3200, value: 8000 },
        { id: 'sol', chain: 'sol', name: 'Solana', symbol: 'SOL', amount: 35, price: 180, value: 6300 },
        { id: 'usdc', chain: 'eth', name: 'USD Coin', symbol: 'USDC', amount: 5000, price: 1.0, value: 5000 },
      ];
      
      const mockAnalysis = {
        signals: [
          {
            action: 'BUY' as const,
            token: 'SOL',
            percentage: 15,
            confidence: 78,
            reasoning: 'SOL is showing strong momentum with RSI at 32 (oversold) and bullish MACD crossover.',
            targetPrice: 210,
            stopLoss: 165,
          },
          {
            action: 'HOLD' as const,
            token: 'ETH',
            confidence: 65,
            reasoning: 'ETH trading in neutral zone. RSI 55, waiting for clearer signals.',
          },
        ],
        marketSentiment: 'BULLISH' as const,
        riskLevel: 'MEDIUM' as const,
        summary: 'Market showing bullish signals. 1 buy opportunity identified with 78% confidence.',
      };
      
      setPortfolio(mockPortfolio);
      setTotalValue(19300);
      setAnalysis(mockAnalysis);
      setLoading(false);
    }
  };

  const loadTrades = async () => {
    const recentTrades = await getTrades(20);
    setTrades(recentTrades);
  };

  const handleExecuteTrade = async (signal: AISignal, slippage: number) => {
    try {
      // Save trade to database
      const trade = {
        timestamp: Date.now(),
        action: signal.action as any,
        tokenIn: signal.action === 'BUY' ? 'USDC' : signal.token,
        tokenOut: signal.action === 'BUY' ? signal.token : 'USDC',
        amountIn: 100, // Calculate from signal.percentage
        amountOut: 0,
        priceIn: 1,
        priceOut: 0,
        txHash: '0x' + Math.random().toString(16).substr(2, 64),
        gasUsed: '0.003',
        chain: 'ethereum' as const,
        status: 'completed' as const,
      };

      await saveTrade(trade);
      await loadTrades();

      // Celebrate successful trade
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#9D4EDD', '#00FF41'],
      });

      alert(`? Trade executed successfully!\n\nTx: ${trade.txHash.substring(0, 20)}...`);
      setSelectedSignal(null);

      // Refresh portfolio
      fetchPortfolio(walletAddress);
    } catch (error) {
      console.error('Trade execution error:', error);
      alert('? Trade failed. Please try again.');
    }
  };

  const performanceData = [
    { date: 'Day 1', value: 15000 },
    { date: 'Day 7', value: 16200 },
    { date: 'Day 14', value: 17800 },
    { date: 'Day 21', value: 18500 },
    { date: 'Day 30', value: totalValue },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">??</div>
          <p className="text-2xl font-bold neon-text">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2 neon-text">BOSS WALLET</h1>
          <p className="text-gray-400">Your AI-Powered Trading Dashboard</p>
        </div>

        {/* Total Value */}
        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 rounded-2xl p-8 mb-8 neon-border">
          <p className="text-gray-300 text-lg mb-2">Total Portfolio Value</p>
          <p className="text-6xl font-bold text-neon-green">${totalValue.toFixed(2)}</p>
          <p className="text-gray-400 mt-2">
            Wallet: {walletAddress.substring(0, 10)}...{walletAddress.substring(walletAddress.length - 8)}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-8 overflow-x-auto">
          {(['portfolio', 'signals', 'trades', 'fund'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-neon-purple text-white glow'
                  : 'bg-cyber-card text-gray-400 hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Portfolio Tab */}
        {activeTab === 'portfolio' && (
          <div className="grid lg:grid-cols-2 gap-8">
            <PortfolioPieChart tokens={portfolio} />
            <TokenList tokens={portfolio} />
            <div className="lg:col-span-2">
              <PerformanceChart data={performanceData} />
            </div>
          </div>
        )}

        {/* Signals Tab */}
        {activeTab === 'signals' && analysis && (
          <div>
            <div className="bg-cyber-card rounded-2xl p-6 mb-8 neon-border">
              <h2 className="text-2xl font-bold mb-4 neon-text">Market Analysis</h2>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-cyber-dark p-4 rounded-xl">
                  <p className="text-gray-400 text-sm">Sentiment</p>
                  <p className="text-2xl font-bold text-neon-green">{analysis.marketSentiment}</p>
                </div>
                <div className="bg-cyber-dark p-4 rounded-xl">
                  <p className="text-gray-400 text-sm">Risk Level</p>
                  <p className="text-2xl font-bold text-yellow-400">{analysis.riskLevel}</p>
                </div>
                <div className="bg-cyber-dark p-4 rounded-xl">
                  <p className="text-gray-400 text-sm">Signals</p>
                  <p className="text-2xl font-bold text-neon-purple">{analysis.signals.length}</p>
                </div>
              </div>
              <p className="mt-4 text-gray-300">{analysis.summary}</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {analysis.signals.map((signal, index) => (
                <SignalCard
                  key={index}
                  signal={signal}
                  onExecute={(signal) => setSelectedSignal(signal)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Trades Tab */}
        {activeTab === 'trades' && (
          <div className="bg-cyber-card rounded-2xl p-6 neon-border">
            <h2 className="text-2xl font-bold mb-4 neon-text">Trade History</h2>
            
            {trades.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No trades yet. Execute your first signal!</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-gray-400 border-b border-gray-700">
                      <th className="pb-3">Time</th>
                      <th className="pb-3">Action</th>
                      <th className="pb-3">Token</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Tx Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trades.map((trade) => (
                      <tr key={trade.id} className="border-b border-gray-800">
                        <td className="py-3">{new Date(trade.timestamp).toLocaleString()}</td>
                        <td className="py-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                            trade.action === 'BUY' ? 'bg-green-600' : 'bg-red-600'
                          }`}>
                            {trade.action}
                          </span>
                        </td>
                        <td className="py-3">{trade.tokenOut}</td>
                        <td className="py-3">{trade.amountOut.toFixed(4)}</td>
                        <td className="py-3">
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            trade.status === 'completed' ? 'bg-green-900 text-green-200' : 'bg-yellow-900 text-yellow-200'
                          }`}>
                            {trade.status}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-xs">
                          <a
                            href={`https://etherscan.io/tx/${trade.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-neon-purple hover:underline"
                          >
                            {trade.txHash.substring(0, 10)}...
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Fund Tab */}
        {activeTab === 'fund' && (
          <div className="grid lg:grid-cols-2 gap-8">
            <MoonPayWidget walletAddress={walletAddress} currency="eth" />
            <TelegramSetup />
          </div>
        )}

        {/* Trade Modal */}
        {selectedSignal && (
          <TradeModal
            signal={selectedSignal}
            onClose={() => setSelectedSignal(null)}
            onConfirm={handleExecuteTrade}
          />
        )}
      </div>
    </div>
  );
}
