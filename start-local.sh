#!/bin/bash

# PR Review Agent va jprq-ni birga ishga tushirish skripti

# Portni belgilash (Common portlar band bo'lishi mumkinligi uchun 4242 tanlandi)
export PORT=4242

echo "🚀 PR Review Agent ishga tushirilmoqda..."

# Docker orqali orqafonda (background) ishga tushirish
docker-compose up -d --build

# Agent to'liq ishga tushishi uchun biroz kutamiz
echo "⏳ Agent konteynerda ishga tushishi kutilmoqda..."
sleep 5

echo "🌐 jprq tunnel ochilmoqda..."
echo "⚠️  DIQQAT: jprq bergan URL-ni GitLab Webhook sozlamalariga kiriting!"

# jprq-ni ishga tushirish (subdomain bilan doimiy URL olish uchun)
jprq http $PORT -s review-agent

# Agar foydalanuvchi Ctrl+C bossa, ikkala jarayonni ham to'xtatamiz
function cleanup {
    echo "🛑 To'xtatilmoqda..."
    docker-compose down
    exit
}

trap cleanup SIGINT SIGTERM

# Ikkala jarayon tugashini kutamiz
wait $AGENT_PID
