import pytest
from app.battery_lifecycle import BatteryLifecycleEngine as E


@pytest.mark.parametrize("current,next_stage", [
    (None, "MANUFACTURED"),
    ("MANUFACTURED", "DISTRIBUTED"),
    ("DISTRIBUTED", "IN_OPERATION"),
    ("IN_OPERATION", "MAINTENANCE"),
    ("MAINTENANCE", "IN_OPERATION"),
    ("IN_OPERATION", "SECOND_LIFE"),
    ("SECOND_LIFE", "RECYCLING"),
    ("RECYCLING", "RECYCLED"),
])
def test_valid_transition(current, next_stage):
    assert E.validate_transition(current, next_stage)


@pytest.mark.parametrize("current,next_stage", [
    (None, "RECYCLED"),
    ("MANUFACTURED", "RECYCLED"),
    ("RECYCLED", "IN_OPERATION"),
    ("DISTRIBUTED", "MANUFACTURED"),
    ("IN_OPERATION", "UNKNOWN"),
])
def test_invalid_transition(current, next_stage):
    with pytest.raises(ValueError):
        E.validate_transition(current, next_stage)


def test_terminal_stage():
    assert E.allowed_transitions("RECYCLED") == []


def test_initial_stage():
    assert E.allowed_transitions(None) == ["MANUFACTURED"]
