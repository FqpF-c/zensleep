"""Heuristic sleep insight extraction for ZenSleep."""

from __future__ import annotations

from collections import Counter
from datetime import datetime
from statistics import pstdev
from typing import Dict, Iterable, List, Sequence, Tuple

TimeSeries = Sequence[Dict[str, object]]


def _avg(values: Iterable[float]) -> float:
    values = list(values)
    if not values:
        return 0.0
    return sum(values) / len(values)


def _time_to_minutes(time_str: str) -> int:
    time_str = (time_str or "00:00")[:5]
    hour, minute = map(int, time_str.split(":"))
    if hour < 12:
        hour += 24
    return hour * 60 + minute


def _stress_score(stress_value: str) -> int:
    mapping = {
        "none": 0,
        "low": 1,
        "moderate": 2,
        "high": 3,
        "severe": 4,
        "extreme": 4,
    }
    return mapping.get(str(stress_value).lower(), 0)


def _format_percentage(count: int, total: int) -> str:
    if total <= 0:
        return "0%"
    return f"{round((count / total) * 100)}%"


def _build_insight(title: str, impact: str, evidence: str, recommendation: str) -> Dict[str, str]:
    return {
        "title": title,
        "impact": impact,
        "evidence": evidence,
        "recommendation": recommendation,
    }


def generate_sleep_insights(sleep_data: TimeSeries) -> Tuple[List[Dict[str, str]], List[str]]:
    """Analyze sleep data to uncover likely disruptors and focus tags."""

    if not sleep_data:
        return [], []

    poor_nights = [
        entry
        for entry in sleep_data
        if entry.get("quality", 0) <= 6 or entry.get("duration", 0) < 7
    ]
    good_nights = [
        entry
        for entry in sleep_data
        if entry not in poor_nights
    ]

    insights: List[Dict[str, str]] = []
    focus_tags: set[str] = set()

    if len(poor_nights) < 1:
        return insights, list(focus_tags)

    avg_duration_poor = _avg(e.get("duration", 0) for e in poor_nights)
    if avg_duration_poor < 7:
        insights.append(
            _build_insight(
                "Short Sleep Duration",
                "high" if avg_duration_poor < 6.5 else "medium",
                f"Average duration on restless nights is {avg_duration_poor:.1f}h.",
                "Set a consistent wind-down and target at least 7 hours in bed.",
            )
        )
        focus_tags.update({"sleep", "deep_sleep"})

    avg_wakeups = _avg(e.get("wakeups", 0) for e in poor_nights)
    if avg_wakeups >= 2:
        insights.append(
            _build_insight(
                "Frequent Wake-ups",
                "high" if avg_wakeups >= 3 else "medium",
                f"Restless nights average {avg_wakeups:.1f} awakenings.",
                "Try calming audio and bedroom adjustments to reduce disturbances.",
            )
        )
        focus_tags.add("deep_sleep")

    avg_caffeine_poor = _avg(e.get("caffeine_mg", 0) for e in poor_nights)
    avg_caffeine_good = _avg(e.get("caffeine_mg", 0) for e in good_nights)
    caffeine_delta = avg_caffeine_poor - avg_caffeine_good
    if avg_caffeine_poor >= 200 or caffeine_delta >= 60:
        evidence = (
            f"Caffeine averages {avg_caffeine_poor:.0f}mg on tough nights"
            + (f" (≈{caffeine_delta:.0f}mg more than good nights)." if good_nights else ".")
        )
        insights.append(
            _build_insight(
                "High Evening Caffeine",
                "medium" if avg_caffeine_poor < 260 else "high",
                evidence,
                "Cut caffeine at least 6 hours before bedtime and hydrate instead.",
            )
        )
        focus_tags.update({"calming", "relax"})

    avg_exercise = _avg(e.get("exercise_min", 0) for e in poor_nights)
    if avg_exercise < 30:
        insights.append(
            _build_insight(
                "Low Daily Movement",
                "medium",
                f"Movement averages {avg_exercise:.0f} min on poor sleep days.",
                "Schedule light exercise or walking earlier in the day to boost sleep pressure.",
            )
        )
        focus_tags.add("meditation")

    stress_scores = [_stress_score(e.get("perceived_stress", "low")) for e in poor_nights]
    avg_stress = _avg(stress_scores)
    high_stress_count = sum(score >= 2 for score in stress_scores)
    if avg_stress >= 2 or high_stress_count >= max(1, len(poor_nights) // 2):
        pct = _format_percentage(high_stress_count, len(poor_nights))
        insights.append(
            _build_insight(
                "Elevated Stress Levels",
                "high" if avg_stress >= 2.5 else "medium",
                f"{pct} of restless nights reported moderate to extreme stress.",
                "Use guided breathing or meditation audio before bed to downshift stress.",
            )
        )
        focus_tags.update({"stress", "breathing", "mindfulness"})

    dream_flags = [bool(e.get("had_dreams")) for e in poor_nights]
    if dream_flags and sum(dream_flags) / len(dream_flags) >= 0.6:
        pct = _format_percentage(sum(dream_flags), len(dream_flags))
        insights.append(
            _build_insight(
                "Vivid Dreams Disrupting Sleep",
                "medium",
                f"Dream activity noted on {pct} of restless nights.",
                "Try deeper relaxation audio to reduce overactive mind before bed.",
            )
        )
        focus_tags.update({"ambient", "relax"})

    sleep_minutes = [_time_to_minutes(e.get("sleep_time", "00:00")) for e in sleep_data]
    wake_minutes = [_time_to_minutes(e.get("wake_time", "07:00")) for e in sleep_data]

    if len(sleep_minutes) > 1:
        sleep_variability = pstdev(sleep_minutes)
        wake_variability = pstdev(wake_minutes)
        if sleep_variability >= 75 or wake_variability >= 60:
            insights.append(
                _build_insight(
                    "Irregular Sleep Schedule",
                    "medium" if sleep_variability < 120 else "high",
                    "Bedtime varies by more than 1 hour across entries.",
                    "Wind down at a consistent time and queue calming audio nightly.",
                )
            )
            focus_tags.update({"sleep", "calming"})

    mood_counter = Counter(str(e.get("mood", "Neutral")).lower() for e in poor_nights)
    if mood_counter:
        worst_mood, worst_count = mood_counter.most_common(1)[0]
        if worst_mood in {"very bad", "bad"} and worst_count >= len(poor_nights) / 2:
            pct = _format_percentage(worst_count, len(poor_nights))
            insights.append(
                _build_insight(
                    "Low Mood Linked to Sleep",
                    "medium",
                    f"Mood logged as {worst_mood.title()} on {pct} of restless nights.",
                    "Pair sleep mode with positive journaling and gentle audio to uplift tone.",
                )
            )
            focus_tags.update({"ambient", "mindfulness"})

    return insights, sorted(focus_tags)
