import pytest
from pydantic import ValidationError
from app.battery_agent_routes import AgentInputs, analyze

def payload():
    return {"telemetry":{"soh_percent":78,"temperature_c":42,"cell_imbalance_mv":65,"cycles":1200,"degradation_pct_per_100_cycles":1.5},
            "evidence":{"technical":"review","supply_chain":"unknown","compliance":"documented","data_integrity":"gap"},
            "carbon":{"capacity_kwh":75,"materials_kg_co2e":3000,"manufacturing_kwh":1500,"electricity_kg_co2e_per_kwh":0.4,"transport_kg_co2e":200,"end_of_life_kg_co2e":100}}

def test_demo():
    result=analyze(AgentInputs(**payload()))
    assert result["priority"]=="HIGH"
    assert result["maintenance"]["score"]==50
    assert result["risk"]["score"]==55
    assert result["carbon"]["total_kg_co2e"]==3900
    assert len(result["findings"])==3
    assert "supply_chain" in result["findings"][1]["text"]

def test_routine():
    p=payload()
    p["telemetry"].update(soh_percent=95,temperature_c=25,cell_imbalance_mv=10,cycles=10,degradation_pct_per_100_cycles=0)
    p["evidence"].update(technical="no_flag",supply_chain="documented",compliance="documented",data_integrity="documented")
    assert analyze(AgentInputs(**p))["priority"]=="ROUTINE"

def test_review():
    p=payload()
    p["telemetry"].update(soh_percent=95,temperature_c=25,cell_imbalance_mv=10,cycles=10,degradation_pct_per_100_cycles=0)
    p["evidence"].update(technical="review",supply_chain="documented",compliance="documented",data_integrity="documented")
    assert analyze(AgentInputs(**p))["priority"]=="REVIEW"

def test_invalid():
    p=payload()
    p["carbon"]["capacity_kwh"]=0
    with pytest.raises(ValidationError):
        AgentInputs(**p)
