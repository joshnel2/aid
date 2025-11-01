import * as bip39 from 'bip39';
import { ethers } from 'ethers';
import { Keypair } from '@solana/web3.js';
import HDKey from 'hdkey';

export interface WalletKeys {
  mnemonic: string;
  ethereum: {
    address: string;
    privateKey: string;
  };
  solana: {
    address: string;
    privateKey: string;
  };
}

/**
 * Generate a new 12-word BIP39 mnemonic and derive ETH + SOL wallets
 */
export function generateWallet(): WalletKeys {
  // Generate 12-word mnemonic (128 bits entropy)
  const mnemonic = bip39.generateMnemonic(128);
  
  // Derive Ethereum wallet (m/44'/60'/0'/0/0)
  const ethWallet = ethers.Wallet.fromPhrase(mnemonic);
  
  // Derive Solana wallet (m/44'/501'/0'/0')
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const hdkey = HDKey.fromMasterSeed(seed);
  const solPath = "m/44'/501'/0'/0'";
  const solKeypair = Keypair.fromSeed(hdkey.derive(solPath).privateKey);
  
  return {
    mnemonic,
    ethereum: {
      address: ethWallet.address,
      privateKey: ethWallet.privateKey,
    },
    solana: {
      address: solKeypair.publicKey.toBase58(),
      privateKey: Buffer.from(solKeypair.secretKey).toString('hex'),
    },
  };
}

/**
 * Restore wallet from mnemonic
 */
export function restoreWallet(mnemonic: string): WalletKeys {
  if (!bip39.validateMnemonic(mnemonic)) {
    throw new Error('Invalid mnemonic phrase');
  }
  
  const ethWallet = ethers.Wallet.fromPhrase(mnemonic);
  
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const hdkey = HDKey.fromMasterSeed(seed);
  const solPath = "m/44'/501'/0'/0'";
  const solKeypair = Keypair.fromSeed(hdkey.derive(solPath).privateKey);
  
  return {
    mnemonic,
    ethereum: {
      address: ethWallet.address,
      privateKey: ethWallet.privateKey,
    },
    solana: {
      address: solKeypair.publicKey.toBase58(),
      privateKey: Buffer.from(solKeypair.secretKey).toString('hex'),
    },
  };
}

/**
 * Encrypt keystore with password (for secure export)
 */
export async function createKeystore(
  privateKey: string,
  password: string
): Promise<string> {
  const wallet = new ethers.Wallet(privateKey);
  const keystore = await wallet.encrypt(password);
  return keystore;
}

/**
 * Decrypt keystore with password
 */
export async function decryptKeystore(
  keystore: string,
  password: string
): Promise<string> {
  const wallet = await ethers.Wallet.fromEncryptedJson(keystore, password);
  return wallet.privateKey;
}

/**
 * Get ETH balance
 */
export async function getEthBalance(
  address: string,
  rpcUrl: string = 'https://eth.llamarpc.com'
): Promise<string> {
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance);
}

/**
 * Get SOL balance
 */
export async function getSolBalance(
  address: string,
  rpcUrl: string = 'https://api.mainnet-beta.solana.com'
): Promise<string> {
  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getBalance',
      params: [address],
    }),
  });
  const data = await response.json();
  return (data.result.value / 1e9).toFixed(6);
}

/**
 * Sign Ethereum transaction
 */
export async function signEthTransaction(
  privateKey: string,
  to: string,
  value: string,
  data: string = '0x',
  gasLimit: string = '21000',
  maxFeePerGas?: string,
  maxPriorityFeePerGas?: string
) {
  const wallet = new ethers.Wallet(privateKey);
  
  const tx = {
    to,
    value: ethers.parseEther(value),
    data,
    gasLimit: BigInt(gasLimit),
    maxFeePerGas: maxFeePerGas ? ethers.parseUnits(maxFeePerGas, 'gwei') : undefined,
    maxPriorityFeePerGas: maxPriorityFeePerGas ? ethers.parseUnits(maxPriorityFeePerGas, 'gwei') : undefined,
  };
  
  return await wallet.signTransaction(tx);
}

/**
 * Validate Ethereum address
 */
export function isValidEthAddress(address: string): boolean {
  return ethers.isAddress(address);
}

/**
 * Validate Solana address
 */
export function isValidSolAddress(address: string): boolean {
  try {
    const key = new (require('@solana/web3.js').PublicKey)(address);
    return key.toBase58() === address;
  } catch {
    return false;
  }
}
