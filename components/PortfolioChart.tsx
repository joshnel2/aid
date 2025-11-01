'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

interface Token {
  symbol: string;
  value: number;
  amount: number;
}

const COLORS = ['#9D4EDD', '#00FF41', '#00D9FF', '#FF006E', '#FFBE0B'];

export function PortfolioPieChart({ tokens }: { tokens: Token[] }) {
  const data = tokens.map((token, index) => ({
    name: token.symbol,
    value: token.value,
    color: COLORS[index % COLORS.length],
  }));

  return (
    <div className="bg-cyber-card rounded-2xl p-6 neon-border">
      <h3 className="text-2xl font-bold mb-4 neon-text">Portfolio Allocation</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) =>
              `${name}: ${(percent * 100).toFixed(1)}%`
            }
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1A1F3A',
              border: '2px solid #9D4EDD',
              borderRadius: '10px',
            }}
            formatter={(value: number) => `$${value.toFixed(2)}`}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PerformanceChart({ data }: { data: Array<{ date: string; value: number }> }) {
  return (
    <div className="bg-cyber-card rounded-2xl p-6 neon-border">
      <h3 className="text-2xl font-bold mb-4 neon-text">30-Day Performance</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />
          <XAxis dataKey="date" stroke="#999" />
          <YAxis stroke="#999" />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1A1F3A',
              border: '2px solid #9D4EDD',
              borderRadius: '10px',
            }}
            formatter={(value: number) => `$${value.toFixed(2)}`}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#00FF41"
            strokeWidth={3}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TokenList({ tokens }: { tokens: Token[] }) {
  return (
    <div className="bg-cyber-card rounded-2xl p-6 neon-border">
      <h3 className="text-2xl font-bold mb-4 neon-text">Holdings</h3>
      <div className="space-y-3">
        {tokens.map((token, index) => (
          <div
            key={index}
            className="bg-cyber-dark p-4 rounded-xl flex justify-between items-center"
          >
            <div>
              <p className="text-xl font-bold">{token.symbol}</p>
              <p className="text-gray-400">{token.amount.toFixed(4)} tokens</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-neon-green">
                ${token.value.toFixed(2)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
