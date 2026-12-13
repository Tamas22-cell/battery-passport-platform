import pytest
from app.battery_rul import BatteryRULEngine


def test_rul_prediction():
    result = BatteryRULEngine.predict(90, 0.01, 1)
    assert result["remaining_cycles"] == 1000
    assert result["remaining_days"] == 1000
    assert result["remaining_years"] == 2.74
    assert result["validated"] is False


@pytest.mark.parametrize("soh,rate,expected", [
    (80, 0.01, "CRITICAL"),
    (75, 0.01, "CRITICAL"),
    (90, 0.2, "HIGH"),
    (90, 0.05, "MEDIUM"),
    (90, 0.01, "LOW"),
])
def test_risk_classification(soh, rate, expected):
    result = BatteryRULEngine.predict(soh, rate, 1)
    assert result["risk_level"] == expected


@pytest.mark.parametrize("soh,rate,cycles,eol", [
    (-1, 0.01, 1, 80),
    (101, 0.01, 1, 80),
    (90, 0, 1, 80),
    (90, -0.01, 1, 80),
    (90, 0.01, 0, 80),
    (90, 0.01, -1, 80),
    (90, 0.01, 1, 100),
    (90, 0.01, 1, 0),
    (float("nan"), 0.01, 1, 80),
])
def test_invalid_input(soh, rate, cycles, eol):
    with pytest.raises(ValueError):
        BatteryRULEngine.predict(soh, rate, cycles, eol)
