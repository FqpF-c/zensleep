"""
ZENSLEEP DIAGNOSTIC TOOL
Run this to find out exactly what's wrong
"""

import os
import sys

print("=" * 60)
print("ZENSLEEP DIAGNOSTIC TOOL")
print("=" * 60)

issues_found = []
warnings = []

# Check 1: Database and Data
print("\n[1/5] Checking Database...")
try:
    import database as db
    user_id = 1
    sleep_data = db.get_sleep_history(user_id, 365)
    
    if len(sleep_data) == 0:
        issues_found.append("❌ NO SLEEP DATA - Graphs and AI will not work")
        print("   ❌ No sleep entries found")
        print("   → Solution: Log sleep or import CSV data")
    elif len(sleep_data) < 3:
        warnings.append(f"⚠️  Only {len(sleep_data)} entries - Need 3+ for AI analysis")
        print(f"   ⚠️  Found {len(sleep_data)} entries (need 3+ for AI)")
    else:
        print(f"   ✅ Found {len(sleep_data)} sleep entries")
except Exception as e:
    issues_found.append(f"❌ Database error: {e}")
    print(f"   ❌ Error: {e}")

# Check 2: Environment Variables
print("\n[2/5] Checking Environment Variables...")
try:
    from dotenv import load_dotenv
    load_dotenv()
    
    api_key = os.getenv('GEMINI_API_KEY')
    if not api_key:
        issues_found.append("❌ GEMINI_API_KEY not set - AI analysis will fail")
        print("   ❌ GEMINI_API_KEY not found in .env")
    elif len(api_key) < 20:
        issues_found.append("❌ GEMINI_API_KEY looks invalid")
        print("   ❌ API key seems too short")
    else:
        print(f"   ✅ GEMINI_API_KEY is set ({api_key[:20]}...)")
except Exception as e:
    issues_found.append(f"❌ Environment error: {e}")
    print(f"   ❌ Error: {e}")

# Check 3: Required Packages
print("\n[3/5] Checking Required Packages...")
required_packages = {
    'flask': 'Flask',
    'pandas': 'pandas',
    'google.generativeai': 'google-generativeai',
    'openpyxl': 'openpyxl',
    'dotenv': 'python-dotenv'
}

for module_name, package_name in required_packages.items():
    try:
        __import__(module_name)
        print(f"   ✅ {package_name}")
    except ImportError:
        issues_found.append(f"❌ Missing package: {package_name}")
        print(f"   ❌ {package_name} not installed")

# Check 4: AI Analyzer
print("\n[4/5] Checking AI Analyzer...")
try:
    from ai_analyzer import AIAnalyzer
    analyzer = AIAnalyzer()
    print("   ✅ AI Analyzer initialized successfully")
except Exception as e:
    issues_found.append(f"❌ AI Analyzer failed: {e}")
    print(f"   ❌ Error: {e}")

# Check 5: Static Files
print("\n[5/5] Checking Static Files...")
critical_files = [
    'templates/index.html',
    'static/app.js',
    'static/style.css',
    'database.py',
    'app.py'
]

for file_path in critical_files:
    if os.path.exists(file_path):
        print(f"   ✅ {file_path}")
    else:
        issues_found.append(f"❌ Missing file: {file_path}")
        print(f"   ❌ {file_path} not found")

# Summary
print("\n" + "=" * 60)
print("DIAGNOSTIC SUMMARY")
print("=" * 60)

if not issues_found and not warnings:
    print("\n✅ ALL CHECKS PASSED!")
    print("\nYour ZenSleep should work correctly.")
    print("If you still have issues:")
    print("1. Restart the server: python app.py")
    print("2. Clear browser cache (Ctrl+Shift+Delete)")
    print("3. Check browser console (F12) for errors")
else:
    if issues_found:
        print("\n❌ ISSUES FOUND:\n")
        for issue in issues_found:
            print(f"  {issue}")
    
    if warnings:
        print("\n⚠️  WARNINGS:\n")
        for warning in warnings:
            print(f"  {warning}")
    
    print("\n" + "=" * 60)
    print("SOLUTIONS:")
    print("=" * 60)
    
    if any("NO SLEEP DATA" in i for i in issues_found):
        print("\n📊 TO FIX GRAPHS & AI:")
        print("  1. Log sleep entries via the 'Log Sleep' button, OR")
        print("  2. Import CSV data (see TROUBLESHOOTING.md for format)")
    
    if any("GEMINI_API_KEY" in i for i in issues_found):
        print("\n🔑 TO FIX AI ANALYSIS:")
        print("  1. Get API key from: https://makersuite.google.com/app/apikey")
        print("  2. Add to .env file: GEMINI_API_KEY=your_key_here")
    
    if any("Missing package" in i for i in issues_found):
        print("\n📦 TO FIX MISSING PACKAGES:")
        print("  Run: pip install -r req.txt")

print("\n" + "=" * 60)
print("For more help, see TROUBLESHOOTING.md")
print("=" * 60 + "\n")
