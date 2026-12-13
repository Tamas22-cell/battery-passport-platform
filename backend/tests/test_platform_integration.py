import os
os.environ["BATTERY_API_KEY"] = "integration-test-only"
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_all_module_routes_mounted():
    paths = app.openapi()["paths"]
    expected = {
        "/database/batteries": "get",
        "/eu-compliance/assess": "post",
        "/battery-health/assess": "post",
        "/battery-rul/predict": "post",
        "/public/battery-lifecycle/{battery_id}": "get",
        "/supply-chain/{battery_id}": "get",
        "/carbon-footprint/calculate": "post",
        "/recycling/calculate": "post",
        "/predictive-maintenance/assess": "post",
        "/battery-risk/assess": "post",
        "/digital-twin/simulate": "post",
        "/battery-agent/analyze": "post",
    }
    for path, method in expected.items():
        assert method in paths.get(path, {}), path

def test_protected_status():
    assert client.get("/battery-lifecycle/status").status_code == 401
    assert client.get("/battery-lifecycle/status", headers={"X-API-Key":"wrong"}).status_code == 401
    assert client.get("/battery-lifecycle/status", headers={"X-API-Key":"integration-test-only"}).status_code == 200

def test_integrated_agent():
    response = client.post("/battery-agent/analyze", json={
        "telemetry":{"soh_percent":78,"temperature_c":42,"cell_imbalance_mv":65,"cycles":1200,"degradation_pct_per_100_cycles":1.5},
        "evidence":{"technical":"review","supply_chain":"unknown","compliance":"documented","data_integrity":"gap"},
        "carbon":{"capacity_kwh":75,"materials_kg_co2e":3000,"manufacturing_kwh":1500,"electricity_kg_co2e_per_kwh":0.4,"transport_kg_co2e":200,"end_of_life_kg_co2e":100}
    })
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["priority"] == "HIGH"
    assert result["carbon"]["total_kg_co2e"] == 3900
    assert len(result["findings"]) == 3

def test_invalid_agent_payload():
    assert client.post("/battery-agent/analyze", json={}).status_code == 422
