'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import WalletCreator from '@/components/WalletCreator';

export default function WalletPage() {
  const router = useRouter();

  const handleWalletCreated = (address: string) => {
    // Store wallet creation status
    localStorage.setItem('boss_wallet_created', 'true');
    localStorage.setItem('boss_wallet_address', address);
    
    // Redirect to dashboard
    setTimeout(() => {
      router.push('/dashboard');
    }, 1000);
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 neon-text">
            Setup Your Wallet
          </h1>
          <p className="text-xl text-gray-300">
            Create or restore your secure crypto wallet
          </p>
        </div>

        <WalletCreator onWalletCreated={handleWalletCreated} />

        <div className="mt-12 bg-yellow-900 border-2 border-yellow-600 rounded-2xl p-6 max-w-2xl mx-auto">
          <h3 className="text-xl font-bold mb-3 flex items-center">
            ?? Security Best Practices
          </h3>
          <ul className="space-y-2 text-yellow-200">
            <li>? <strong>Never share</strong> your recovery phrase with anyone</li>
            <li>? <strong>Write it down</strong> on paper and store safely</li>
            <li>? <strong>Never store it</strong> digitally (screenshots, cloud, email)</li>
            <li>? <strong>BOSS WALLET will never ask</strong> for your recovery phrase</li>
            <li>? <strong>If you lose it</strong>, your funds are gone forever</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
