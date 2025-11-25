"""Utility module exposing curated calming audio tracks for ZenSleep."""

from __future__ import annotations

import random
from typing import Dict, Iterable, List, Optional

_AUDIO_LIBRARY: List[Dict[str, object]] = [
    {
        "id": "rain-forest",
        "title": "Gentle Rain in the Forest",
        "source": "youtube",
        "video_id": "lFcSrYw-ARY",
        "duration_label": "3h",
        "tags": ["rain", "calming", "sleep", "nature"],
        "description": "Soft rainfall with distant thunder to quiet racing thoughts.",
    },
    {
        "id": "ocean-rest",
        "title": "Ocean Waves for Deep Sleep",
        "source": "youtube",
        "video_id": "1ZYbU82GVz4",
        "duration_label": "2h",
        "tags": ["ocean", "deep_sleep", "relax"],
        "description": "Rolling ocean surf designed to slow breathing and heart rate before bed.",
    },
    {
        "id": "guided-breath",
        "title": "12-Min Guided Sleep Breathing",
        "source": "youtube",
        "video_id": "p8Ls3v7PK6Y",
        "duration_label": "12m",
        "tags": ["breathing", "stress", "mindfulness"],
        "description": "Short guided breathing practice to release tension and ease into sleep.",
    },
    {
        "id": "ambient-stars",
        "title": "Starry Night Ambient Tones",
        "source": "youtube",
        "video_id": "1PZOC4C0wFk",
        "duration_label": "1h",
        "tags": ["ambient", "focus", "meditation"],
        "description": "Soft synth pads and chimes for gentle sleep-focused meditation.",
    },
    {
        "id": "forest-meditation",
        "title": "Guided Forest Meditation",
        "source": "youtube",
        "video_id": "ZToicYcHIOU",
        "duration_label": "15m",
        "tags": ["meditation", "stress", "mindfulness"],
        "description": "A spoken nature visualization to help transition into sleep mode.",
    },
]


def _with_thumbnails(tracks: Iterable[Dict[str, object]]) -> List[Dict[str, object]]:
    enriched: List[Dict[str, object]] = []
    for track in tracks:
        video_id = track.get("video_id")
        thumb = (
            f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg" if video_id else None
        )
        enriched.append({**track, "thumbnail_url": thumb})
    return enriched


def get_audio_tracks(tag: Optional[str] = None) -> List[Dict[str, object]]:
    """Return curated calming audio tracks, optionally filtered by tag."""

    if tag:
        tag_lower = tag.lower()
        tagged = [
            track
            for track in _AUDIO_LIBRARY
            if any(tag_lower == t.lower() for t in track.get("tags", []))
        ]
        if tagged:
            return _with_thumbnails(tagged)
    return _with_thumbnails(_AUDIO_LIBRARY)


def pick_track_for_focus(focus_tags: Optional[Iterable[str]] = None) -> Dict[str, object]:
    """Pick a single track that best matches the requested focus tags."""

    tracks = list(_AUDIO_LIBRARY)
    if focus_tags:
        focus_lower = {tag.lower() for tag in focus_tags}
        matches = [
            track
            for track in tracks
            if focus_lower.intersection({t.lower() for t in track.get("tags", [])})
        ]
        if matches:
            return _with_thumbnails(matches[:1])[0]
    return _with_thumbnails([random.choice(tracks)])[0]
