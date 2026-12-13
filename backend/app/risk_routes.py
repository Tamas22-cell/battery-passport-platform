from typing import Literal
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/battery-risk", tags=["Battery Risk"])
Evidence = Literal["documented", "gap", "unknown"]
Technical = Literal["no_flag", "review", "urgent", "unknown"]

class RiskInputs(BaseModel):
    technical: Technical
    supply_chain: Evidence
    compliance: Evidence
    data_integrity: Evidence

@router.post("/assess")
def assess(data: RiskInputs):
    technical = {"no_flag": 0, "review": 20, "urgent": 40, "unknown": 40}
    weights = {"supply_chain": 20, "compliance": 25, "data_integrity": 15}
    domains = {"technical": {"status": data.technical, "points": technical[data.technical], "maximum": 40}}
    for name, weight in weights.items():
        status = getattr(data, name)
        domains[name] = {"status": status, "points": 0 if status == "documented" else weight, "maximum": weight}
    score = sum(d["points"] for d in domains.values())
    unknown = [name for name, d in domains.items() if d["status"] == "unknown"]
    priority = "HIGH" if score >= 50 or data.technical == "urgent" else "MEDIUM" if score >= 20 or unknown else "LOW"
    return {"score": score, "priority": priority, "domains": domains, "unknown_domains": unknown,
            "assessment": "Illustrative evidence-gap screening, not failure probability, legal certification or safety clearance."}
