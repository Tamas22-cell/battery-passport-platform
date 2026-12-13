from fastapi import APIRouter
from pydantic import BaseModel
from .maintenance_routes import MaintenanceInputs, assess as maintenance
from .risk_routes import RiskInputs, assess as risk
from .carbon_routes import CarbonInputs, calculate as carbon

router = APIRouter(prefix="/battery-agent", tags=["Battery Agent"])

class AgentInputs(BaseModel):
    telemetry: MaintenanceInputs
    evidence: RiskInputs
    carbon: CarbonInputs

@router.post("/analyze")
def analyze(data: AgentInputs):
    m = maintenance(data.telemetry)
    r = risk(data.evidence)
    c = carbon(data.carbon)
    priority = "HIGH" if "HIGH" in (m["priority"], r["priority"]) else "REVIEW" if m["priority"] == "REVIEW" or r["priority"] == "MEDIUM" else "ROUTINE"
    findings = [
        {"source": "Predictive Maintenance", "text": m["recommendation"]},
        {"source": "Battery Risk", "text": "Missing evidence: " + ", ".join(r["unknown_domains"]) if r["unknown_domains"] else "Review declared evidence and its provenance."},
        {"source": "Carbon Footprint", "text": "Scenario emissions only; obtain verified activity data before making claims."},
    ]
    return {"priority": priority, "maintenance": m, "risk": r, "carbon": c, "findings": findings,
            "method": "Deterministic read-only orchestration of three analytical engines. No LLM, trained ML or live telemetry."}
