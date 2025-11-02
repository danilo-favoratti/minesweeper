#!/bin/bash
# Quick start script for Minesweeper

echo "🎮 Starting Minesweeper server..."

# Check if .env exists, if not create with defaults
if [ ! -f .env ]; then
    echo "📝 Creating .env with default settings..."
    echo "BOARD_WIDTH=30" > .env
    echo "BOARD_HEIGHT=30" >> .env
    echo "MINE_COUNT=150" >> .env
fi

# Check if venv exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate venv
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install -q -r requirements.txt

# Run server
echo "🚀 Starting server on http://localhost:8000"
cd backend && python3 main.py

