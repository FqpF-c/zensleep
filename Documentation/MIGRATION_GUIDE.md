# Migration from Streamlit to Flask - Complete Guide

## Overview

ZenSleep has been completely migrated from Streamlit to Flask with major architectural improvements and enhanced features.

## What Changed

### Architecture
- **Before**: Streamlit single-file application with session state
- **After**: Flask REST API with SQLite database and modern frontend

### Key Improvements

1. **Data Persistence**
   - SQLite database replaces session-based storage
   - Data persists across application restarts
   - Supports multiple users (framework ready)

2. **Security**
   - API keys moved to environment variables
   - No hardcoded credentials in source code
   - Session-based user management

3. **Modern UI**
   - Responsive design with TailwindCSS
   - Interactive charts with Chart.js
   - Better user experience and navigation

4. **Better Architecture**
   - Separation of concerns (MVC pattern)
   - RESTful API endpoints
   - Modular code structure

5. **Enhanced AI Analysis**
   - Improved prompts for better insights
   - Fallback analysis if API fails
   - Better error handling

## File Structure Comparison

### Old (Streamlit)
```
hted.py                    # All code in one file (415 lines)
generateor.py              # Sample data generator
req.txt                    # Dependencies
```

### New (Flask)
```
app.py                     # Flask routes and API
database.py                # Database operations
ai_analyzer.py             # AI analysis logic
templates/index.html       # Frontend HTML
static/style.css           # Custom styles
static/app.js              # Frontend JavaScript
.env                       # Environment variables
.env.example               # Template for env vars
.gitignore                 # Git ignore file
README.md                  # Documentation
MIGRATION_GUIDE.md         # This file
req.txt                    # Updated dependencies
generateor.py              # Sample data generator (no comments)
```

## How to Run the New Application

1. **Install Dependencies**
```bash
pip install -r req.txt
```

2. **Configure Environment**
   - Copy `.env.example` to `.env`
   - Add your Gemini API key

3. **Run Application**
```bash
python app.py
```

4. **Access**
   - Open browser: http://localhost:5000

## Feature Comparison

| Feature | Streamlit | Flask |
|---------|-----------|-------|
| Data Storage | Session (temporary) | SQLite (persistent) |
| UI Framework | Streamlit widgets | Custom HTML/CSS/JS |
| Charts | Matplotlib/Seaborn | Chart.js |
| API | N/A | RESTful endpoints |
| Import/Export | Yes | Enhanced |
| AI Analysis | Yes | Improved |
| Mobile Support | Limited | Responsive |
| Multi-user | No | Framework ready |
| Security | Exposed API key | Environment vars |

## API Endpoints

The new Flask application provides these endpoints:

- `GET /` - Main application
- `GET/POST /api/user/profile` - User profile
- `POST /api/sleep/log` - Log sleep entry
- `GET /api/sleep/history` - Get sleep data
- `GET /api/sleep/stats` - Statistics
- `POST /api/sleep/analyze` - AI analysis
- `GET /api/sleep/visualizations` - Chart data
- `POST /api/sleep/import` - Import data
- `GET /api/sleep/export` - Export data
- `DELETE /api/sleep/delete/<id>` - Delete entry

## Database Schema

### users table
- id (PRIMARY KEY)
- name
- age
- gender
- occupation
- created_at

### sleep_entries table
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- date
- sleep_time
- wake_time
- duration
- quality
- wakeups
- had_dreams
- caffeine_mg
- exercise_min
- mood
- perceived_stress
- created_at

### stress_analyses table
- id (PRIMARY KEY)
- user_id (FOREIGN KEY)
- stress_level
- stress_assessment
- key_observations (JSON)
- recommendations (JSON)
- analyzed_at

## Migration Steps for Existing Data

If you have data in the old Streamlit app:

1. Export data using the old application
2. Start the new Flask application
3. Use the Import feature to load your data
4. Data will be stored in SQLite database

## Removed Files

- `hted.py` → Renamed to `hted_old_streamlit.py.bak` (backup)
- `ex.py` → Deleted (unrelated Diffie-Hellman code)

## Code Quality Improvements

1. **No Comments in Code**
   - All comments removed as requested
   - Self-documenting code with clear names
   - Documentation in README files

2. **Better Error Handling**
   - Try-catch blocks for all operations
   - User-friendly error messages
   - Fallback mechanisms

3. **Validation**
   - Input validation on all endpoints
   - Type checking and sanitization
   - Required field enforcement

## Future Enhancement Possibilities

1. User authentication system
2. Multi-user support with login
3. Email notifications
4. Wearable device integration
5. Social features
6. Progressive Web App (PWA)
7. Advanced analytics dashboard
8. Sleep goal tracking
9. Reminder system
10. Export to PDF reports

## Troubleshooting

### Common Issues

**Database not created**
- Ensure write permissions in project directory
- Check database.py for errors

**AI analysis fails**
- Verify GEMINI_API_KEY in .env file
- Check API quota/credits
- Review ai_analyzer.py logs

**Import fails**
- Ensure file has required columns
- Check file format (xlsx, xls, csv)
- Verify data types match expected format

**Charts not showing**
- Check browser console for JavaScript errors
- Ensure Chart.js is loaded
- Verify data is being fetched from API

## Support

For issues or questions:
1. Check README.md for usage instructions
2. Review this migration guide
3. Check browser console for errors
4. Verify all dependencies are installed

## Conclusion

The migration from Streamlit to Flask provides a more robust, scalable, and maintainable application with better user experience and data persistence. All core features have been preserved and enhanced.
