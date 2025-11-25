from flask import Flask, render_template, request, jsonify, session, send_file
from flask_cors import CORS
import os
from datetime import datetime, timedelta
import json
from dotenv import load_dotenv
from database import Database
from ai_analyzer import AIAnalyzer
from calming_audio import get_audio_tracks, pick_track_for_focus
from sleep_insights import generate_sleep_insights
import pandas as pd
import io

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', os.urandom(24))
CORS(app)

db = Database()
ai_analyzer = AIAnalyzer()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/user/profile', methods=['GET', 'POST'])
def user_profile():
    if request.method == 'POST':
        data = request.json
        user_id = session.get('user_id', 1)
        db.save_user_profile(user_id, data)
        return jsonify({'status': 'success', 'message': 'Profile updated'})
    else:
        user_id = session.get('user_id', 1)
        profile = db.get_user_profile(user_id)
        return jsonify(profile or {})

@app.route('/api/sleep/log', methods=['POST'])
def log_sleep():
    try:
        data = request.json
        user_id = session.get('user_id', 1)
        
        sleep_dt = datetime.strptime(f"{data['date']} {data['sleep_time']}", "%Y-%m-%d %H:%M")
        wake_dt = datetime.strptime(f"{data['date']} {data['wake_time']}", "%Y-%m-%d %H:%M")
        
        if wake_dt <= sleep_dt:
            wake_dt += timedelta(days=1)
        
        duration = (wake_dt - sleep_dt).total_seconds() / 3600
        
        sleep_entry = {
            'user_id': user_id,
            'date': data['date'],
            'sleep_time': data['sleep_time'],
            'wake_time': data['wake_time'],
            'duration': round(duration, 2),
            'quality': data['quality'],
            'wakeups': data.get('wakeups', 0),
            'had_dreams': data.get('had_dreams', False),
            'caffeine_mg': data.get('caffeine_mg', 0),
            'exercise_min': data.get('exercise_min', 0),
            'mood': data.get('mood', 'Neutral'),
            'perceived_stress': data.get('perceived_stress', 'Low')
        }
        
        db.add_sleep_entry(sleep_entry)
        return jsonify({'status': 'success', 'message': 'Sleep data logged', 'duration': duration})
    
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 400

@app.route('/api/sleep/history', methods=['GET'])
def sleep_history():
    user_id = session.get('user_id', 1)
    days = request.args.get('days', 365, type=int)
    entries = db.get_sleep_history(user_id, days)
    return jsonify(entries)

@app.route('/api/sleep/stats', methods=['GET'])
def sleep_stats():
    user_id = session.get('user_id', 1)
    stats = db.get_sleep_statistics(user_id)
    return jsonify(stats)

@app.route('/api/sleep/analyze', methods=['POST'])
def analyze_stress():
    try:
        print("\n=== AI ANALYSIS REQUEST ===")
        user_id = session.get('user_id', 1)
        print(f"User ID: {user_id}")
        
        profile = db.get_user_profile(user_id)
        print(f"Profile: {profile}")
        
        sleep_data = db.get_sleep_history(user_id, 365)
        print(f"Sleep data entries: {len(sleep_data)}")

        heuristic_insights, focus_tags = generate_sleep_insights(sleep_data)
        print(f"Heuristic insights found: {len(heuristic_insights)}")

        if len(sleep_data) < 3:
            print("WARNING: Insufficient data for AI model. Returning heuristic insights only.")
            recommended_track = pick_track_for_focus(focus_tags or ["calming"])
            return jsonify({
                'status': 'partial',
                'message': 'Need at least 3 days of data for full AI insights. Showing heuristic findings.',
                'analysis': None,
                'heuristic_insights': heuristic_insights,
                'focus_tags': focus_tags,
                'recommended_audio': recommended_track
            })

        print("Calling AI analyzer...")
        analysis = ai_analyzer.analyze_stress(profile, sleep_data)
        print(f"Analysis result: {analysis}")

        db.save_analysis(user_id, analysis)
        print("Analysis saved to database")

        recommended_track = pick_track_for_focus(focus_tags or ["sleep"])

        return jsonify({
            'status': 'success',
            'analysis': analysis,
            'heuristic_insights': heuristic_insights,
            'focus_tags': focus_tags,
            'recommended_audio': recommended_track
        })
    
    except Exception as e:
        print(f"ERROR in analyze_stress: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/sleep/visualizations', methods=['GET'])
def get_visualizations():
    print("\n=== VISUALIZATION REQUEST ===")
    user_id = session.get('user_id', 1)
    days = request.args.get('days', 90, type=int)
    print(f"User ID: {user_id}, Days requested: {days}")
    
    # First try with requested days
    entries = db.get_sleep_history(user_id, days)
    print(f"Found {len(entries)} entries with {days} day filter")
    
    # If no data found, try getting ALL data (no date filter)
    if not entries:
        print("No entries with date filter, trying all data...")
        entries = db.get_sleep_history(user_id, 0)  # 0 = get all data
        print(f"Found {len(entries)} total entries (all dates)")
    
    if not entries:
        print("ERROR: No data available at all")
        return jsonify({'status': 'error', 'message': 'No data available'}), 400
    
    # Limit to last 30 entries to avoid clutter
    if len(entries) > 30:
        print(f"Limiting to last 30 entries out of {len(entries)}")
        entries = entries[:30]
    
    visualization_data = {
        'dates': [e['date'] for e in entries],
        'durations': [e['duration'] for e in entries],
        'qualities': [e['quality'] for e in entries],
        'wakeups': [e['wakeups'] for e in entries],
        'caffeine': [e['caffeine_mg'] for e in entries],
        'exercise': [e['exercise_min'] for e in entries]
    }
    
    print(f"Returning visualization data with {len(visualization_data['dates'])} data points")
    return jsonify(visualization_data)

@app.route('/api/sleep/import', methods=['POST'])
def import_data():
    try:
        if 'file' not in request.files:
            return jsonify({'status': 'error', 'message': 'No file provided'}), 400
        
        file = request.files['file']
        user_id = session.get('user_id', 1)
        
        if file.filename.endswith('.xlsx') or file.filename.endswith('.xls'):
            df = pd.read_excel(file)
        elif file.filename.endswith('.csv'):
            df = pd.read_csv(file)
        else:
            return jsonify({'status': 'error', 'message': 'Invalid file format'}), 400
        
        required_cols = ['date', 'sleep_time', 'wake_time', 'quality']
        if not all(col in df.columns for col in required_cols):
            return jsonify({'status': 'error', 'message': 'Missing required columns'}), 400
        
        imported_count = 0
        errors = []
        for idx, row in df.iterrows():
            try:
                # Parse and format date properly
                date_str = str(row['date'])
                if 'T' in date_str:
                    date_str = date_str.split('T')[0]
                else:
                    date_str = date_str[:10]
                
                sleep_entry = {
                    'user_id': user_id,
                    'date': date_str,
                    'sleep_time': str(row['sleep_time']),
                    'wake_time': str(row['wake_time']),
                    'duration': float(row.get('duration', 8.0)),
                    'quality': int(row['quality']),
                    'wakeups': int(row.get('wakeups', 0)),
                    'had_dreams': bool(row.get('had_dreams', False)),
                    'caffeine_mg': int(row.get('caffeine_mg', 0)),
                    'exercise_min': int(row.get('exercise_min', 0)),
                    'mood': str(row.get('mood', 'Neutral')),
                    'perceived_stress': str(row.get('perceived_stress', 'Low'))
                }
                db.add_sleep_entry(sleep_entry)
                imported_count += 1
            except Exception as e:
                errors.append(f"Row {idx + 2}: {str(e)}")
                continue
        
        return jsonify({'status': 'success', 'message': f'Imported {imported_count} entries'})
    
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/sleep/export', methods=['GET'])
def export_data():
    user_id = session.get('user_id', 1)
    format_type = request.args.get('format', 'csv')
    entries = db.get_sleep_history(user_id, 365)
    
    if not entries:
        return jsonify({'status': 'error', 'message': 'No data to export'}), 400
    
    df = pd.DataFrame(entries)
    
    if format_type == 'excel':
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Sleep Data')
        output.seek(0)
        return send_file(output, download_name=f'sleep_data_{datetime.now().strftime("%Y%m%d")}.xlsx',
                        as_attachment=True, mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    else:
        output = io.StringIO()
        df.to_csv(output, index=False)
        output.seek(0)
        return send_file(io.BytesIO(output.getvalue().encode()), 
                        download_name=f'sleep_data_{datetime.now().strftime("%Y%m%d")}.csv',
                        as_attachment=True, mimetype='text/csv')

@app.route('/api/sleep/delete/<int:entry_id>', methods=['DELETE'])
def delete_entry(entry_id):
    user_id = session.get('user_id', 1)
    db.delete_sleep_entry(user_id, entry_id)
    return jsonify({'status': 'success', 'message': 'Entry deleted'})

@app.route('/api/analysis/history', methods=['GET'])
def analysis_history():
    user_id = session.get('user_id', 1)
    analyses = db.get_analysis_history(user_id, limit=10)
    return jsonify(analyses)


@app.route('/api/audio/tracks', methods=['GET'])
def audio_tracks():
    tag = request.args.get('tag')
    tracks = get_audio_tracks(tag)
    return jsonify({'tracks': tracks})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
