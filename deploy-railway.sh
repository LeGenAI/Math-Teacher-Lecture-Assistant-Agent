#!/bin/bash

# Math Teacher Lecture Assistant - Railway Deployment Script
# This script automates the Railway deployment process

echo "🚀 Starting Railway Deployment for Math Teacher Lecture Assistant"
echo "=================================================="

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Login to Railway (if not already logged in)
echo "🔐 Checking Railway authentication..."
railway whoami &> /dev/null || {
    echo "Please login to Railway:"
    railway login
}

# Initialize or link to Railway project
echo "🔗 Setting up Railway project..."
if [ ! -f ".railway/railway.toml" ]; then
    echo "Creating new Railway project..."
    railway init
else
    echo "Using existing Railway project..."
    railway link
fi

# Set required environment variables
echo "🔧 Setting up environment variables..."
echo "You need to set the following environment variables:"
echo "1. TEACHER_AUTH_SECRET (JWT secret)"
echo "2. TEACHER_USERNAME (teacher login)"
echo "3. TEACHER_PASSWORD (secure password)"
echo ""

read -p "Enter JWT secret (or press enter to generate): " jwt_secret
if [ -z "$jwt_secret" ]; then
    jwt_secret=$(openssl rand -base64 32)
    echo "Generated JWT secret: $jwt_secret"
fi

read -p "Enter teacher username (default: teacher): " username
username=${username:-teacher}

read -s -p "Enter teacher password: " password
echo ""

read -p "Enter your OpenAI API key (optional, press enter to skip): " openai_key

# Set environment variables in Railway
echo "Setting environment variables..."
railway variables set TEACHER_AUTH_SECRET="$jwt_secret"
railway variables set TEACHER_USERNAME="$username" 
railway variables set TEACHER_PASSWORD="$password"
railway variables set NODE_ENV="production"
railway variables set NEXT_TELEMETRY_DISABLED="1"

if [ ! -z "$openai_key" ]; then
    railway variables set OPENAI_API_KEY="$openai_key"
fi

# Build and deploy
echo "🏗️ Building and deploying application..."
railway up --detach

echo ""
echo "✅ Deployment initiated!"
echo "=================================================="
echo "🔍 Monitor deployment: railway logs --follow"
echo "🌐 Get app URL: railway domain"
echo "📊 Dashboard: railway status"
echo ""
echo "📋 Post-deployment checklist:"
echo "□ Test login at: https://your-app.up.railway.app/login"
echo "□ Verify teacher dashboard access"
echo "□ Test PDF upload functionality"
echo "□ Check health endpoint: /api/health"
echo ""
echo "🎉 Your Math Teacher Lecture Assistant is being deployed to Railway!"