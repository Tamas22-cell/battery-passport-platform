import pytest
from pydantic import ValidationError
from app.recycling_routes import RecyclingInput, calculate

def demo():
    return {"battery_mass_kg":500,"materials":[
        {"material":"Lithium","mass_kg":8,"recovery_pct":80},
        {"material":"Copper","mass_kg":40,"recovery_pct":95},
        {"material":"Aluminium","mass_kg":60,"recovery_pct":90},
        {"material":"Graphite","mass_kg":50,"recovery_pct":70}]}

def test_demo():
    r=calculate(RecyclingInput(**demo()))
    assert r["recovered_kg"] == pytest.approx(133.4)
    assert r["unrecovered_modeled_kg"] == pytest.approx(24.6)
    assert r["unmodeled_mass_kg"] == 342
    assert r["recovered_share_of_battery_pct"] == pytest.approx(26.68)

@pytest.mark.parametrize("rate", [-1,101,float("nan"),float("inf")])
def test_bad_recovery(rate):
    d=demo();d["materials"][0]["recovery_pct"]=rate
    with pytest.raises(ValidationError):
        RecyclingInput(**d)

@pytest.mark.parametrize("mass", [0,-1,100])
def test_invalid_total_mass(mass):
    d=demo();d["battery_mass_kg"]=mass
    with pytest.raises(ValidationError):
        RecyclingInput(**d)

@pytest.mark.parametrize("name", [" ", " copper "])
def test_invalid_name(name):
    d=demo();d["materials"][0]["material"]=name
    with pytest.raises(ValidationError):
        RecyclingInput(**d)
