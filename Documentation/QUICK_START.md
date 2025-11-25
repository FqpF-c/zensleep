# ZenSleep - Quick Start Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
pip install -r req.txt
```

### 2. Configure API Key
Edit `.env` file:
```
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Run Application
```bash
python app.py
```

Then open: **http://localhost:5000**

---

## 📋 First Time Setup Checklist

- [ ] Python 3.8+ installed
- [ ] Dependencies installed (`pip install -r req.txt`)
- [ ] Gemini API key configured in `.env`
- [ ] Application runs without errors
- [ ] Browser opens to localhost:5000

---

## 🎯 Quick Actions

### Log Your First Sleep Entry
1. Click **"Log Sleep"** in navigation
2. Fill in the form with your sleep data
3. Click **"Log Sleep Data"**

### View Your Dashboard
1. Click **"Dashboard"** in navigation
2. See your sleep statistics and charts
3. Browse your sleep history table

### Get AI Analysis
1. Log at least 3 days of sleep data
2. Go to Dashboard
3. Click **"Analyze Stress Levels with AI"**
4. Review personalized insights

### Import Existing Data
1. Prepare Excel/CSV file with columns:
   - Required: `date`, `sleep_time`, `wake_time`, `quality`
2. Click **"Import"** button on dashboard
3. Select your file

### Export Your Data
- Click **"CSV"** or **"Excel"** button to download

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| Module not found | Run `pip install -r req.txt` |
| AI analysis fails | Check your Gemini API key in `.env` |
| Port 5000 in use | Change port in `app.py` (last line) |
| Database error | Delete `zensleep.db` and restart |

---

## 📁 Important Files

- `app.py` - Start the application here
- `.env` - Your API key configuration
- `zensleep.db` - Your data (auto-created)
- `README.md` - Full documentation

---

## 💡 Tips

- Log sleep data daily for best AI insights
- Need at least 3 entries for analysis
- Export data regularly as backup
- Update your profile for personalized analysis

---

## 🆘 Need Help?

1. Check `README.md` for detailed documentation
2. Review `MIGRATION_GUIDE.md` for migration info
3. See `PROJECT_SUMMARY.md` for complete overview

---

**Enjoy tracking your sleep with ZenSleep! 🌙✨**
