import pytest
from pydantic import ValidationError
from app.risk_routes import RiskInputs, assess

def inputs(**overrides):
    return RiskInputs(**({"technical":"no_flag","supply_chain":"documented","compliance":"documented","data_integrity":"documented"} | overrides))

def test_demo():
    result = assess(inputs(technical="review", supply_chain="unknown", data_integrity="gap"))
    assert result["score"] == 55
    assert result["priority"] == "HIGH"
    assert result["unknown_domains"] == ["supply_chain"]

def test_no_flags():
    assert assess(inputs())["score"] == 0
    assert assess(inputs())["priority"] == "LOW"

def test_all_unknown():
    result = assess(inputs(technical="unknown", supply_chain="unknown", compliance="unknown", data_integrity="unknown"))
    assert result["score"] == 100
    assert len(result["unknown_domains"]) == 4

def test_urgent():
    assert assess(inputs(technical="urgent"))["priority"] == "HIGH"

def test_medium():
    assert assess(inputs(technical="review"))["priority"] == "MEDIUM"

@pytest.mark.parametrize("changes", [{"technical":"safe"},{"supply_chain":"verified"},{"compliance":""},{"data_integrity":None}])
def test_invalid(changes):
    with pytest.raises(ValidationError):
        inputs(**changes)
