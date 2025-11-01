'use client';

import { useState, useEffect } from 'react';
import { verifyTelegramBot } from '@/lib/telegram';
import { saveSettings, getSettings } from '@/lib/storage';

export default function TelegramSetup() {
  const [chatId, setChatId] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [botUsername, setBotUsername] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    // Load saved settings
    getSettings().then((settings) => {
      if (settings) {
        setChatId(settings.telegramChatId || '');
        setNotifications(settings.telegramNotifications);
      }
    });

    // Verify bot
    verifyTelegramBot().then((result) => {
      if (result.valid) {
        setBotUsername(result.botUsername || '');
      }
    });
  }, []);

  const handleSave = async () => {
    await saveSettings({
      telegramChatId: chatId,
      telegramNotifications: notifications,
      autoTradingEnabled: false,
      riskLevel: 'MEDIUM',
      slippageTolerance: 0.5,
      maxTradesPerDay: 10,
      subscriptionActive: true,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="bg-cyber-card rounded-2xl p-6 neon-border">
      <h3 className="text-2xl font-bold mb-4 neon-text">Telegram Alerts</h3>
      
      {botUsername && (
        <div className="bg-green-900 border-2 border-green-500 rounded-xl p-4 mb-4">
          <p className="text-green-200">
            ? Bot connected: <span className="font-bold">@{botUsername}</span>
          </p>
        </div>
      )}

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-gray-400 text-sm mb-2">
            How to get your Chat ID:
          </label>
          <ol className="text-sm text-gray-300 list-decimal list-inside space-y-1">
            <li>Open Telegram and search for <span className="font-bold">@userinfobot</span></li>
            <li>Start a chat with the bot</li>
            <li>Copy your Chat ID</li>
            <li>Paste it below</li>
          </ol>
        </div>

        <div>
          <label className="block text-gray-400 text-sm mb-2">
            Telegram Chat ID
          </label>
          <input
            type="text"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            placeholder="123456789"
            className="w-full bg-cyber-dark text-white p-3 rounded-xl border-2 border-gray-600 focus:border-neon-purple outline-none"
          />
        </div>

        <label className="flex items-center space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
            className="w-5 h-5"
          />
          <span className="text-white">Enable trade notifications</span>
        </label>
      </div>

      <button
        onClick={handleSave}
        className={`w-full font-bold py-3 px-6 rounded-xl transition-all ${
          isSaved
            ? 'bg-green-600 text-white'
            : 'bg-neon-purple hover:bg-purple-600 text-white glow'
        }`}
      >
        {isSaved ? '? Saved!' : '?? Save Settings'}
      </button>
    </div>
  );
}
