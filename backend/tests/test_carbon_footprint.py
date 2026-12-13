import pytest
from pydantic import ValidationError
from app.carbon_routes import CarbonInputs, calculate

def inputs(**overrides):
    return CarbonInputs(**({"capacity_kwh":75,"materials_kg_co2e":3000,
        "manufacturing_kwh":1500,"electricity_kg_co2e_per_kwh":0.4,
        "transport_kg_co2e":200,"end_of_life_kg_co2e":100} | overrides))

def test_demo():
    result = calculate(inputs())
    assert result["total_kg_co2e"] == 3900
    assert result["kg_co2e_per_kwh_capacity"] == 52
    assert result["stages_kg_co2e"]["manufacturing_electricity"] == 600

@pytest.mark.parametrize("changes", [
    {"capacity_kwh":0}, {"materials_kg_co2e":-1},
    {"manufacturing_kwh":-1}, {"electricity_kg_co2e_per_kwh":float("nan")},
    {"transport_kg_co2e":float("inf")}, {"end_of_life_kg_co2e":-1},
])
def test_invalid(changes):
    with pytest.raises(ValidationError):
        inputs(**changes)
