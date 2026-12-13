from fastapi import APIRouter
from pydantic import BaseModel, Field, ConfigDict

router = APIRouter(prefix="/predictive-maintenance", tags=["Predictive Maintenance"])

class MaintenanceInputs(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    soh_percent: float = Field(ge=0, le=100)
    temperature_c: float = Field(ge=-60, le=150)
    cell_imbalance_mv: float = Field(ge=0, le=5000)
    cycles: int = Field(ge=0, le=1000000)
    degradation_pct_per_100_cycles: float = Field(ge=0, le=100)

@router.post("/assess")
def assess(data: MaintenanceInputs):
    # Illustrative screening thresholds, not chemistry-specific safety limits.
    factors = [
        ("Low state of health", 30 if data.soh_percent < 70 else 15 if data.soh_percent < 80 else 0),
        ("Temperature excursion", 30 if data.temperature_c >= 50 or data.temperature_c <= -10 else 15 if data.temperature_c >= 40 or data.temperature_c < 0 else 0),
        ("Cell imbalance", 20 if data.cell_imbalance_mv >= 100 else 10 if data.cell_imbalance_mv >= 50 else 0),
        ("Cycle exposure", 10 if data.cycles >= 2000 else 5 if data.cycles >= 1000 else 0),
        ("Degradation trend", 10 if data.degradation_pct_per_100_cycles >= 3 else 5 if data.degradation_pct_per_100_cycles >= 1 else 0),
    ]
    score = sum(points for _, points in factors)
    priority = "HIGH" if score >= 50 or factors[1][1] == 30 else "REVIEW" if score >= 20 else "ROUTINE"
    return {"score": score, "priority": priority,
            "factors": [{"name": name, "points": points} for name, points in factors],
            "recommendation": {"HIGH": "Escalate to qualified battery personnel and follow manufacturer procedures.",
                               "REVIEW": "Arrange a qualified review of telemetry and maintenance history.",
                               "ROUTINE": "Continue manufacturer-specified inspections; this is not a safety clearance."}[priority],
            "method": "Illustrative rule-based screening; not trained ML, failure probability or operational safety certification."}
