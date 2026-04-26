"""
Tests for UserModel validation and weekly regeneration safety.
"""

import json

import pytest

from app.coaching.user_model import UserModel, apply_weekly_regeneration, is_valid_regeneration


# ── is_valid_regeneration ─────────────────────────────────────────────────────

def test_valid_regen_with_data():
    current = UserModel(annual_goals=["Goal 1"], taste_signals=["Naval Ravikant"])
    regen = UserModel(annual_goals=["Goal 1 updated"], taste_signals=["Naval Ravikant"])
    assert is_valid_regeneration(current, regen) is True


def test_rejects_all_empty_when_current_has_data():
    current = UserModel(annual_goals=["Goal 1"], active_commitments=[], taste_signals=["Nassim Taleb"])
    regen = UserModel()  # all empty
    assert is_valid_regeneration(current, regen) is False


def test_allows_empty_regen_when_current_is_also_empty():
    current = UserModel()
    regen = UserModel()
    assert is_valid_regeneration(current, regen) is True


def test_allows_partial_regen_preserving_goals():
    current = UserModel(annual_goals=["Goal 1"], taste_signals=[])
    regen = UserModel(annual_goals=["Goal 1"], active_commitments=[], taste_signals=[])
    # annual_goals is present → not all empty
    assert is_valid_regeneration(current, regen) is True


# ── apply_weekly_regeneration ─────────────────────────────────────────────────

def test_rejects_invalid_json(monkeypatch):
    monkeypatch.setattr("app.coaching.user_model.get_user_model", lambda uid: {})
    monkeypatch.setattr("app.coaching.user_model.save_user_model", lambda uid, m: None)

    result = apply_weekly_regeneration("user-123", "this is not json")
    assert result is False


def test_rejects_schema_mismatch(monkeypatch):
    monkeypatch.setattr("app.coaching.user_model.get_user_model", lambda uid: {
        "annual_goals": ["Goal 1"],
        "taste_signals": ["Author"],
    })
    monkeypatch.setattr("app.coaching.user_model.save_user_model", lambda uid, m: None)

    # Schema mismatch: annual_goals should be list[str], not int
    bad_json = json.dumps({"annual_goals": 42, "taste_signals": []})
    result = apply_weekly_regeneration("user-123", bad_json)
    assert result is False


def test_accepts_valid_regen(monkeypatch):
    saved = {}

    monkeypatch.setattr("app.coaching.user_model.get_user_model", lambda uid: {})
    monkeypatch.setattr("app.coaching.user_model.save_user_model", lambda uid, m: saved.update(m))

    valid_model = UserModel(
        identity="Builder",
        annual_goals=["Ship Phase 1"],
        taste_signals=["Paul Graham"],
    )
    result = apply_weekly_regeneration("user-123", valid_model.model_dump_json())
    assert result is True
    assert saved["annual_goals"] == ["Ship Phase 1"]


def test_rejects_empty_regen_when_model_has_data(monkeypatch):
    monkeypatch.setattr("app.coaching.user_model.get_user_model", lambda uid: {
        "annual_goals": ["Goal 1"],
        "active_commitments": [{"text": "Ship something", "status": "active"}],
        "taste_signals": ["Charlie Munger"],
    })
    monkeypatch.setattr("app.coaching.user_model.save_user_model", lambda uid, m: None)

    empty_model = UserModel()  # all arrays empty
    result = apply_weekly_regeneration("user-123", empty_model.model_dump_json())
    assert result is False
