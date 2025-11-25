"""
Quick script to check if you have sleep data in the database
Run this to debug issues with graphs and AI analysis
"""

import database as db

print("=== CHECKING DATABASE ===\n")

# Check user profile
user_id = 1
profile = db.get_user_profile(user_id)
print(f"User Profile: {profile}\n")

# Check sleep history
sleep_data = db.get_sleep_history(user_id, 365)
print(f"Total sleep entries: {len(sleep_data)}")

if len(sleep_data) == 0:
    print("\n❌ NO SLEEP DATA FOUND!")
    print("   You need to:")
    print("   1. Log some sleep entries, OR")
    print("   2. Import a CSV file with sleep data")
    print("\n   Sample CSV format:")
    print("   date,sleep_time,wake_time,duration,quality,wakeups,had_dreams,caffeine_mg,exercise_min,mood,perceived_stress")
    print("   2024-01-01,23:00,07:00,8.0,8,1,true,100,30,Good,Low")
else:
    print(f"✅ Found {len(sleep_data)} sleep entries")
    print(f"   Date range: {sleep_data[-1]['date']} to {sleep_data[0]['date']}")
    print(f"\n   Recent entries:")
    for entry in sleep_data[:3]:
        print(f"   - {entry['date']}: {entry['duration']}h, Quality: {entry['quality']}/10")
    
    if len(sleep_data) < 3:
        print(f"\n⚠️  Need at least 3 entries for AI analysis (you have {len(sleep_data)})")
    else:
        print(f"\n✅ Enough data for AI analysis")

print("\n=== CHECK COMPLETE ===")
