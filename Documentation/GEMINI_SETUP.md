# Gemini AI Setup

## Get API Key
1. Visit: https://makersuite.google.com/app/apikey
2. Create API Key
3. Copy the key

## Setup
Create `.env.local` in root:
```
VITE_GEMINI_API_KEY=your_key_here
```

Then restart: `npm run dev`

## Features
- **AI Analysis**: Analyzes all logs, provides insights & recommendations
- **Quick Insights**: Auto-generates 3 tips from recent sleep data
- **Data Dashboard**: Shows AI-powered metrics and charts

Logs → AI Analysis → Insights on Home → Metrics on User Data
