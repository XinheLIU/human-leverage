"""
Tests for RAG pipeline recency weighting.
"""

from datetime import datetime, timedelta, timezone

import pytest

from app.coaching.rag import _recency_weight


def test_recent_reflection_has_high_weight():
    now_str = datetime.now(tz=timezone.utc).isoformat()
    w = _recency_weight(now_str, half_life_days=14.0)
    assert w > 0.95  # very recent → near 1.0


def test_14_day_old_reflection_has_half_weight():
    ts = (datetime.now(tz=timezone.utc) - timedelta(days=14)).isoformat()
    w = _recency_weight(ts, half_life_days=14.0)
    assert 0.45 < w < 0.55  # should be ~0.5


def test_old_reflection_has_low_weight():
    ts = (datetime.now(tz=timezone.utc) - timedelta(days=90)).isoformat()
    w = _recency_weight(ts, half_life_days=14.0)
    assert w < 0.05


def test_high_half_life_keeps_old_weight_high():
    ts = (datetime.now(tz=timezone.utc) - timedelta(days=90)).isoformat()
    w = _recency_weight(ts, half_life_days=365.0)
    assert w > 0.7  # weekly review context — old reflections still relevant


def test_invalid_timestamp_returns_neutral():
    w = _recency_weight("not-a-date", half_life_days=14.0)
    assert w == 0.5
