#!/bin/bash

echo "🚀 Starting Sanjeeva Pro Backend API..."
echo ""

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Using Docker instead..."
    docker run -d -p 27017:27017 --name sanjeeva-mongodb mongo:latest
    echo "✅ MongoDB started in Docker"
else
    echo "✅ MongoDB found"
fi

# Install dependencies if needed
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install requirements
echo "📦 Installing dependencies..."
pip install -q -r requirements.txt

# Run seed script
echo "🌱 Seeding database..."
python scripts/seed_data.py

# Start the server
echo ""
echo "🎉 Starting API server at http://localhost:8000"
echo "📚 API Documentation: http://localhost:8000/api/docs"
echo ""
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
