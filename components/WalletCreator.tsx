'use client';

import { useState } from 'react';
import { generateWallet, restoreWallet } from '@/lib/wallet';
import { QRCodeSVG } from 'qrcode.react';
import { saveWallet } from '@/lib/storage';

export default function WalletCreator({
  onWalletCreated,
}: {
  onWalletCreated: (address: string) => void;
}) {
  const [wallet, setWallet] = useState<any>(null);
  const [showBackup, setShowBackup] = useState(false);
  const [backupConfirmed, setBackupConfirmed] = useState(false);
  const [restoreMode, setRestoreMode] = useState(false);
  const [restoreMnemonic, setRestoreMnemonic] = useState('');

  const handleCreateWallet = () => {
    const newWallet = generateWallet();
    setWallet(newWallet);
    setShowBackup(true);
    
    // Save to IndexedDB
    saveWallet({
      address: newWallet.ethereum.address,
      chain: 'ethereum',
      createdAt: Date.now(),
    });
    
    saveWallet({
      address: newWallet.solana.address,
      chain: 'solana',
      createdAt: Date.now(),
    });
  };

  const handleRestoreWallet = () => {
    try {
      const restored = restoreWallet(restoreMnemonic.trim());
      setWallet(restored);
      setShowBackup(false);
      setBackupConfirmed(true);
      
      // Save to IndexedDB
      saveWallet({
        address: restored.ethereum.address,
        chain: 'ethereum',
        createdAt: Date.now(),
      });
      
      saveWallet({
        address: restored.solana.address,
        chain: 'solana',
        createdAt: Date.now(),
      });
    } catch (error) {
      alert('Invalid mnemonic phrase. Please check and try again.');
    }
  };

  const handleContinue = () => {
    if (!backupConfirmed) {
      alert('Please confirm you have saved your recovery phrase!');
      return;
    }
    onWalletCreated(wallet.ethereum.address);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  if (!wallet) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-cyber-card rounded-2xl p-8 neon-border">
          <h2 className="text-3xl font-bold mb-6 neon-text text-center">
            {restoreMode ? 'Restore Wallet' : 'Create Your Wallet'}
          </h2>

          {!restoreMode ? (
            <div className="space-y-6">
              <p className="text-gray-300 text-center">
                Generate a new secure wallet with 12-word recovery phrase
              </p>
              
              <button
                onClick={handleCreateWallet}
                className="w-full bg-neon-purple hover:bg-purple-600 text-white font-bold py-4 px-8 rounded-xl transition-all duration-300 glow"
              >
                ?? Create New Wallet
              </button>

              <button
                onClick={() => setRestoreMode(true)}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300"
              >
                Restore Existing Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <textarea
                value={restoreMnemonic}
                onChange={(e) => setRestoreMnemonic(e.target.value)}
                placeholder="Enter your 12-word recovery phrase..."
                className="w-full bg-cyber-dark text-white p-4 rounded-xl border-2 border-gray-600 focus:border-neon-purple outline-none"
                rows={4}
              />
              
              <button
                onClick={handleRestoreWallet}
                className="w-full bg-neon-green hover:bg-green-500 text-black font-bold py-4 px-8 rounded-xl transition-all duration-300 glow-green"
              >
                ? Restore Wallet
              </button>

              <button
                onClick={() => setRestoreMode(false)}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300"
              >
                Back
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      {showBackup && !backupConfirmed && (
        <div className="bg-red-900 border-2 border-red-500 rounded-2xl p-8 mb-8">
          <h3 className="text-2xl font-bold mb-4 flex items-center">
            ?? SAVE YOUR RECOVERY PHRASE
          </h3>
          <p className="mb-4 text-yellow-200">
            Write down these 12 words in order and store them safely.
            <br />
            <strong>Never share them with anyone!</strong> You will lose access to your funds if you lose this phrase.
          </p>
          
          <div className="bg-black p-6 rounded-xl mb-6">
            <p className="text-xl font-mono break-words">{wallet.mnemonic}</p>
          </div>

          <button
            onClick={() => copyToClipboard(wallet.mnemonic, 'Recovery phrase')}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold py-3 px-6 rounded-xl mb-4"
          >
            ?? Copy Recovery Phrase
          </button>

          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={backupConfirmed}
              onChange={(e) => setBackupConfirmed(e.target.checked)}
              className="w-6 h-6"
            />
            <span className="text-white">
              I have safely saved my recovery phrase
            </span>
          </label>
        </div>
      )}

      <div className="bg-cyber-card rounded-2xl p-8 neon-border">
        <h2 className="text-3xl font-bold mb-8 neon-text text-center">
          Your Wallets
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Ethereum Wallet */}
          <div className="bg-cyber-dark p-6 rounded-xl border-2 border-blue-500">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <span className="mr-2">??</span> Ethereum
            </h3>
            
            <div className="flex justify-center mb-4">
              <QRCodeSVG value={wallet.ethereum.address} size={150} />
            </div>
            
            <p className="text-sm text-gray-400 mb-2">Address:</p>
            <p className="font-mono text-xs break-all mb-4">{wallet.ethereum.address}</p>
            
            <button
              onClick={() => copyToClipboard(wallet.ethereum.address, 'ETH address')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              ?? Copy Address
            </button>
          </div>

          {/* Solana Wallet */}
          <div className="bg-cyber-dark p-6 rounded-xl border-2 border-purple-500">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <span className="mr-2">?</span> Solana
            </h3>
            
            <div className="flex justify-center mb-4">
              <QRCodeSVG value={wallet.solana.address} size={150} />
            </div>
            
            <p className="text-sm text-gray-400 mb-2">Address:</p>
            <p className="font-mono text-xs break-all mb-4">{wallet.solana.address}</p>
            
            <button
              onClick={() => copyToClipboard(wallet.solana.address, 'SOL address')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              ?? Copy Address
            </button>
          </div>
        </div>

        {backupConfirmed && (
          <button
            onClick={handleContinue}
            className="w-full mt-8 bg-neon-green hover:bg-green-500 text-black font-bold py-4 px-8 rounded-xl transition-all duration-300 glow-green"
          >
            Continue to Dashboard ?
          </button>
        )}
      </div>
    </div>
  );
}
