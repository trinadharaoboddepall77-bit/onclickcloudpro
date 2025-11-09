#!/bin/bash

echo "🚀 Cloud Clipboard - Quick Setup Script"
echo "========================================"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your MongoDB connection string!"
    echo ""
fi

# Install root dependencies
echo "📦 Installing root dependencies (MongoDB driver)..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Edit .env and add your MongoDB URI"
echo "2. Run 'npm run dev' to start development server"
echo "3. Or run 'vercel dev' for full API testing"
echo "4. Deploy with 'vercel' or push to GitHub and connect to Vercel"
echo ""
echo "📖 See DEPLOYMENT.md for detailed instructions"
