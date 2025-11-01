#!/bin/bash

# BOSS WALLET - Quick Start Script

echo "🤖 BOSS WALLET - Quick Start"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Install from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed!"
    exit 1
fi

echo "✅ npm version: $(npm -v)"
echo ""

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    echo "✅ Dependencies installed"
    echo ""
else
    echo "✅ Dependencies already installed"
    echo ""
fi

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "⚠️  .env.local not found. Creating from example..."
    cp .env.example .env.local
    echo "✅ Created .env.local"
    echo ""
    echo "📝 IMPORTANT: Edit .env.local and add your API keys"
    echo "   The app will run in DEMO MODE without real API keys"
    echo ""
else
    echo "✅ .env.local exists"
    echo ""
fi

# Start development server
echo "🚀 Starting development server..."
echo ""
echo "📱 Open in browser: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
echo "=============================="
echo ""

npm run dev
