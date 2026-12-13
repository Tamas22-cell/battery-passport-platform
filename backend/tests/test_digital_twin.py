import pytest
from pydantic import ValidationError
from app.digital_twin_routes import TwinInputs, simulate

def inputs(**kw):
    return TwinInputs(**({"capacity_kwh":75,"soh_percent":90,"initial_soc_percent":80,
        "power_kw":20,"efficiency_percent":95,"ambient_c":25,"initial_temperature_c":25,
        "thermal_resistance_c_per_kw":4,"thermal_capacity_kwh_per_c":0.2,"duration_minutes":60} | kw))

def test_demo():
    r=simulate(inputs())
    assert r["usable_capacity_kwh"] == 67.5
    assert r["net_delivered_energy_kwh"] == pytest.approx(20)
    assert r["final_soc_percent"] == pytest.approx((54-20/.95)/67.5*100)
    assert r["final_temperature_c"] == pytest.approx(28.00419, abs=.01)
    assert len(r["points"]) == 13

def test_discharge_limit():
    r=simulate(inputs(power_kw=1000))
    assert r["final_soc_percent"] == pytest.approx(0)
    assert r["net_delivered_energy_kwh"] == pytest.approx(54*.95)

def test_charge_limit():
    r=simulate(inputs(power_kw=-1000))
    assert r["final_soc_percent"] == pytest.approx(100)
    assert r["net_delivered_energy_kwh"] == pytest.approx(-(67.5-54)/.95)

def test_idle():
    r=simulate(inputs(power_kw=0))
    assert r["final_temperature_c"] == 25
    assert r["final_soc_percent"] == 80

def test_partial_step():
    assert simulate(inputs(duration_minutes=7))["points"][-1]["minute"] == 7

@pytest.mark.parametrize("kw",[{"capacity_kwh":0},{"soh_percent":0},{"duration_minutes":1441},{"efficiency_percent":0},{"thermal_capacity_kwh_per_c":0},{"power_kw":float("nan")}])
def test_invalid(kw):
    with pytest.raises(ValidationError):
        inputs(**kw)
