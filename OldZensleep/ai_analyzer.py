import google.generativeai as genai
import json
import os
from dotenv import load_dotenv

load_dotenv()

class AIAnalyzer:
    def __init__(self):
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            raise ValueError("GEMINI_API_KEY not found in environment variables")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-2.5-flash')
        print(f"AI Analyzer initialized with model: gemini-2.5-flash")
    
    def analyze_stress(self, user_profile, sleep_data):
        if not sleep_data or len(sleep_data) < 3:
            raise ValueError("Insufficient sleep data for analysis")
        
        avg_duration = sum(e['duration'] for e in sleep_data) / len(sleep_data)
        avg_quality = sum(e['quality'] for e in sleep_data) / len(sleep_data)
        avg_wakeups = sum(e['wakeups'] for e in sleep_data) / len(sleep_data)
        avg_caffeine = sum(e['caffeine_mg'] for e in sleep_data) / len(sleep_data)
        avg_exercise = sum(e['exercise_min'] for e in sleep_data) / len(sleep_data)
        
        sleep_summary = {
            "user_profile": user_profile,
            "total_entries": len(sleep_data),
            "date_range": f"{sleep_data[-1]['date']} to {sleep_data[0]['date']}",
            "average_metrics": {
                "avg_duration": round(avg_duration, 2),
                "avg_quality": round(avg_quality, 2),
                "avg_wakeups": round(avg_wakeups, 2),
                "avg_caffeine": round(avg_caffeine, 2),
                "avg_exercise": round(avg_exercise, 2)
            },
            "recent_entries": sleep_data[:7]
        }
        
        prompt = f"""You are an expert sleep scientist. Analyze this sleep data and provide BRIEF, actionable insights.

Sleep Data Summary:
{json.dumps(sleep_summary, indent=2)}

Provide your analysis in CONCISE format:

1. STRESS LEVEL: Classify as one of: None, Low, Moderate, High, Severe, Extreme

2. ONE-LINE SUMMARY: A single sentence (max 20 words) summarizing the overall sleep health.

3. KEY INSIGHTS: List 4-5 SHORT bullet points (each max 15 words) about notable patterns.

4. ACTIONABLE SUGGESTIONS: Provide 5-7 suggestions. Each must include:
   - title: Short action title (3-5 words)
   - description: Brief explanation (max 20 words)
   - priority: "high", "medium", or "low"
   - category: "sleep_hygiene", "nutrition", "exercise", "stress_management", or "environment"

Respond ONLY with valid JSON in this exact format:
{{
    "stress_level": "classification",
    "summary": "one-line summary",
    "insights": ["insight 1", "insight 2", ...],
    "suggestions": [
        {{"title": "suggestion title", "description": "brief description", "priority": "high/medium/low", "category": "category"}},
        ...
    ]
}}"""
        
        try:
            response = self.model.generate_content(prompt)
            response_text = response.text.strip()
            
            if response_text.startswith('```json'):
                response_text = response_text[7:]
            if response_text.endswith('```'):
                response_text = response_text[:-3]
            
            response_text = response_text.strip()
            
            analysis = json.loads(response_text)
            
            required_keys = ['stress_level', 'summary', 'insights', 'suggestions']
            if not all(key in analysis for key in required_keys):
                raise ValueError("AI response missing required fields")
            
            return analysis
        
        except json.JSONDecodeError as e:
            fallback_analysis = self._create_fallback_analysis(sleep_summary)
            return fallback_analysis
        
        except Exception as e:
            raise Exception(f"AI analysis failed: {str(e)}")
    
    def _create_fallback_analysis(self, sleep_summary):
        avg_duration = sleep_summary['average_metrics']['avg_duration']
        avg_quality = sleep_summary['average_metrics']['avg_quality']
        avg_wakeups = sleep_summary['average_metrics']['avg_wakeups']
        
        stress_score = 0
        if avg_duration < 6:
            stress_score += 3
        elif avg_duration < 7:
            stress_score += 2
        elif avg_duration > 9:
            stress_score += 1
        
        if avg_quality < 5:
            stress_score += 3
        elif avg_quality < 7:
            stress_score += 2
        
        if avg_wakeups > 3:
            stress_score += 2
        elif avg_wakeups > 1:
            stress_score += 1
        
        stress_levels = {
            0: "None", 1: "Low", 2: "Low", 3: "Moderate", 
            4: "Moderate", 5: "High", 6: "High", 7: "Severe", 8: "Severe"
        }
        stress_level = stress_levels.get(min(stress_score, 8), "Moderate")
        
        return {
            "stress_level": stress_level,
            "summary": f"Sleep quality at {avg_quality:.1f}/10 with {avg_duration:.1f}h average duration.",
            "insights": [
                f"Sleep duration: {avg_duration:.1f}h per night",
                f"Quality rating: {avg_quality:.1f}/10",
                f"Wake-ups: {avg_wakeups:.1f} per night",
                f"Caffeine: {sleep_summary['average_metrics']['avg_caffeine']:.0f}mg daily"
            ],
            "suggestions": [
                {"title": "Consistent Sleep Schedule", "description": "Go to bed and wake up at same time daily", "priority": "high", "category": "sleep_hygiene"},
                {"title": "Reduce Caffeine", "description": "Limit caffeine intake after 2 PM", "priority": "high", "category": "nutrition"},
                {"title": "Regular Exercise", "description": "Exercise daily but not within 3 hours of bedtime", "priority": "medium", "category": "exercise"},
                {"title": "Optimize Sleep Environment", "description": "Keep bedroom cool, dark, and quiet", "priority": "medium", "category": "environment"},
                {"title": "Digital Detox", "description": "Avoid screens 1 hour before bed", "priority": "high", "category": "sleep_hygiene"},
                {"title": "Stress Management", "description": "Practice meditation or relaxation techniques", "priority": "medium", "category": "stress_management"}
            ]
        }
