import pytest
from pydantic import ValidationError
from app.maintenance_routes import MaintenanceInputs, assess

def inputs(**overrides):
    return MaintenanceInputs(**({"soh_percent":76,"temperature_c":42,"cell_imbalance_mv":65,"cycles":1200,"degradation_pct_per_100_cycles":1.5} | overrides))

def test_demo():
    result = assess(inputs())
    assert result["score"] == 50
    assert result["priority"] == "HIGH"

def test_routine():
    result = assess(inputs(soh_percent=95,temperature_c=25,cell_imbalance_mv=10,cycles=100,degradation_pct_per_100_cycles=0.1))
    assert result["score"] == 0
    assert result["priority"] == "ROUTINE"

def test_temperature_escalation():
    result = assess(inputs(soh_percent=95,temperature_c=55,cell_imbalance_mv=10,cycles=100,degradation_pct_per_100_cycles=0.1))
    assert result["score"] == 30
    assert result["priority"] == "HIGH"

def test_maximum():
    assert assess(inputs(soh_percent=50,temperature_c=55,cell_imbalance_mv=150,cycles=2500,degradation_pct_per_100_cycles=4))["score"] == 100

@pytest.mark.parametrize("changes", [{"soh_percent":101},{"temperature_c":float("nan")},{"cell_imbalance_mv":-1},{"cycles":-1},{"cycles":1.5},{"degradation_pct_per_100_cycles":float("inf")}])
def test_invalid(changes):
    with pytest.raises(ValidationError):
        inputs(**changes)
