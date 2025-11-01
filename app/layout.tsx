import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BOSS WALLET - AI Crypto Trading',
  description: 'AI-powered crypto wallet with automated trading. $299/month.',
  manifest: '/manifest.json',
  themeColor: '#9D4EDD',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BOSS WALLET',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
