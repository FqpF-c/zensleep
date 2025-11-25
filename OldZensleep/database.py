import sqlite3
from datetime import datetime, timedelta
import json

class Database:
    def __init__(self, db_name='zensleep.db'):
        self.db_name = db_name
        self.init_db()
    
    def get_connection(self):
        conn = sqlite3.connect(self.db_name)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_db(self):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                age INTEGER,
                gender TEXT,
                occupation TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sleep_entries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                date TEXT,
                sleep_time TEXT,
                wake_time TEXT,
                duration REAL,
                quality INTEGER,
                wakeups INTEGER,
                had_dreams BOOLEAN,
                caffeine_mg INTEGER,
                exercise_min INTEGER,
                mood TEXT,
                perceived_stress TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS stress_analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                stress_level TEXT,
                stress_assessment TEXT,
                key_observations TEXT,
                recommendations TEXT,
                analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        cursor.execute("SELECT COUNT(*) FROM users")
        if cursor.fetchone()[0] == 0:
            cursor.execute("INSERT INTO users (name, age, gender, occupation) VALUES (?, ?, ?, ?)",
                         ('Guest User', 25, 'Other', 'Professional'))
        
        conn.commit()
        conn.close()
    
    def save_user_profile(self, user_id, profile):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            UPDATE users 
            SET name = ?, age = ?, gender = ?, occupation = ?
            WHERE id = ?
        ''', (profile.get('name'), profile.get('age'), profile.get('gender'), 
              profile.get('occupation'), user_id))
        
        conn.commit()
        conn.close()
    
    def get_user_profile(self, user_id):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return {
                'id': row['id'],
                'name': row['name'],
                'age': row['age'],
                'gender': row['gender'],
                'occupation': row['occupation']
            }
        return None
    
    def add_sleep_entry(self, entry):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO sleep_entries 
            (user_id, date, sleep_time, wake_time, duration, quality, wakeups, 
             had_dreams, caffeine_mg, exercise_min, mood, perceived_stress)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (entry['user_id'], entry['date'], entry['sleep_time'], entry['wake_time'],
              entry['duration'], entry['quality'], entry['wakeups'], entry['had_dreams'],
              entry['caffeine_mg'], entry['exercise_min'], entry['mood'], entry['perceived_stress']))
        
        conn.commit()
        conn.close()
    
    def get_sleep_history(self, user_id, days=30):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        if days <= 0:
            # Get all entries if days is 0 or negative
            cursor.execute('''
                SELECT * FROM sleep_entries 
                WHERE user_id = ?
                ORDER BY date DESC
            ''', (user_id,))
        else:
            cutoff_date = (datetime.now() - timedelta(days=days)).strftime('%Y-%m-%d')
            print(f"Filtering dates >= {cutoff_date}")
            
            cursor.execute('''
                SELECT * FROM sleep_entries 
                WHERE user_id = ? AND date >= ?
                ORDER BY date DESC
            ''', (user_id, cutoff_date))
        
        rows = cursor.fetchall()
        
        # Debug: show date range
        if rows:
            dates = [row['date'] for row in rows]
            print(f"Date range in results: {dates[-1]} to {dates[0]}")
        
        conn.close()
        
        return [{
            'id': row['id'],
            'date': row['date'],
            'sleep_time': row['sleep_time'],
            'wake_time': row['wake_time'],
            'duration': row['duration'],
            'quality': row['quality'],
            'wakeups': row['wakeups'],
            'had_dreams': bool(row['had_dreams']),
            'caffeine_mg': row['caffeine_mg'],
            'exercise_min': row['exercise_min'],
            'mood': row['mood'],
            'perceived_stress': row['perceived_stress']
        } for row in rows]
    
    def get_sleep_statistics(self, user_id):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT 
                AVG(duration) as avg_duration,
                AVG(quality) as avg_quality,
                AVG(wakeups) as avg_wakeups,
                AVG(caffeine_mg) as avg_caffeine,
                AVG(exercise_min) as avg_exercise,
                COUNT(*) as total_entries
            FROM sleep_entries
            WHERE user_id = ?
        ''', (user_id,))
        
        row = cursor.fetchone()
        conn.close()
        
        if row and row['total_entries'] > 0:
            return {
                'avg_duration': round(row['avg_duration'], 2) if row['avg_duration'] else 0,
                'avg_quality': round(row['avg_quality'], 2) if row['avg_quality'] else 0,
                'avg_wakeups': round(row['avg_wakeups'], 2) if row['avg_wakeups'] else 0,
                'avg_caffeine': round(row['avg_caffeine'], 2) if row['avg_caffeine'] else 0,
                'avg_exercise': round(row['avg_exercise'], 2) if row['avg_exercise'] else 0,
                'total_entries': row['total_entries']
            }
        return {}
    
    def save_analysis(self, user_id, analysis):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO stress_analyses 
            (user_id, stress_level, stress_assessment, key_observations, recommendations)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, 
              analysis['stress_level'], 
              analysis.get('summary', analysis.get('stress_assessment', '')),
              json.dumps(analysis.get('insights', analysis.get('key_observations', []))), 
              json.dumps(analysis.get('suggestions', analysis.get('recommendations', [])))))
        
        conn.commit()
        conn.close()
    
    def get_analysis_history(self, user_id, limit=10):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM stress_analyses
            WHERE user_id = ?
            ORDER BY analyzed_at DESC
            LIMIT ?
        ''', (user_id, limit))
        
        rows = cursor.fetchall()
        conn.close()
        
        return [{
            'id': row['id'],
            'stress_level': row['stress_level'],
            'stress_assessment': row['stress_assessment'],
            'key_observations': json.loads(row['key_observations']),
            'recommendations': json.loads(row['recommendations']),
            'analyzed_at': row['analyzed_at']
        } for row in rows]
    
    def delete_sleep_entry(self, user_id, entry_id):
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM sleep_entries WHERE id = ? AND user_id = ?', 
                      (entry_id, user_id))
        
        conn.commit()
        conn.close()
