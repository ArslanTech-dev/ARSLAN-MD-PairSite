# ARSLAN-MD ⚡ Multi-Server Pairing

One Vercel website for all your WhatsApp bots (Bot-Hosting, Heroku, etc).
Auto-loads bots from `servers.json` — add a new bot, redeploy, done.

## ✨ Features
- 🎯 Multi-server support (Bot-Hosting + Heroku)
- 🔍 Search + Online/Offline filter
- 🟢 Live users count (X/Max)
- 💜 Purple/Violet dark premium theme
- 🎨 Three.js particle background + auto low-end detection
- ✨ Animation toggle button
- 📋 Pairing code with copy button (particle text)
- 🔄 Auto-polling every 3s
- ✅ Already-paired detect + Unpair button
- 🛡️ Direct fetch + proxy fallback (Heroku CORS safe)
- 🇵🇰 Roman Urdu UI

## 🚀 Deploy on Vercel
1. Fork / clone this repo
2. Import on [vercel.com/new](https://vercel.com/new)
3. Deploy — that's it

## ⚙️ Add a new bot
Edit `servers.json`, push to GitHub. Vercel auto-redeploys.

```json
{
  "id": "arslan-md-11",
  "name": "ARSLAN-MD V11",
  "brand": "ARSLAN TECH'S",
  "description": "New Bot",
  "baseUrl": "https://your-bot.example.com",
  "status": "online",
  "emoji": "🚀",
  "maxSessions": 50
}