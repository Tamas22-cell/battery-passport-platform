import pytest
from app.battery_health import BatteryHealthEngine


@pytest.mark.parametrize("current,expected", [
    (100, "EXCELLENT"),
    (90, "EXCELLENT"),
    (89, "GOOD"),
    (80, "GOOD"),
    (79, "DEGRADED"),
    (70, "DEGRADED"),
    (69, "CRITICAL"),
])
def test_health_classification(current, expected):
    result = BatteryHealthEngine.assess(100, current, 0)
    assert result["health_status"] == expected


def test_health_metrics():
    result = BatteryHealthEngine.assess(75000, 67500, 33750)
    assert result["soh_percent"] == 90
    assert result["soc_percent"] == 50
    assert result["degradation_percent"] == 10


@pytest.mark.parametrize("design,current,energy", [
    (0, 100, 50),
    (-100, 100, 50),
    (100, 0, 0),
    (100, 90, -1),
    (100, 90, 91),
])
def test_invalid_input(design, current, energy):
    with pytest.raises(ValueError):
        BatteryHealthEngine.assess(design, current, energy)
