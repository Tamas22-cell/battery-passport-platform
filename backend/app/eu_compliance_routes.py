from datetime import date

from fastapi import APIRouter
from pydantic import BaseModel, Field

from .eu_compliance import EUComplianceEngine


router = APIRouter(
    prefix="/eu-compliance",
    tags=["EU Battery Compliance"]
)


class EUComplianceRequest(BaseModel):
    category: str = Field(min_length=1)
    capacity_wh: int = Field(gt=0)
    market_date: date | None = None


@router.get("/status")
def compliance_status():
    return {
        "engine": "EU Battery Compliance Engine",
        "version": EUComplianceEngine.VERSION,
        "regulation": EUComplianceEngine.REGULATION,
        "status": "online",
        "mode": "rule-based",
        "certified": False
    }


@router.post("/assess")
def assess_compliance(data: EUComplianceRequest):
    return EUComplianceEngine.assess(
        category=data.category,
        capacity_wh=data.capacity_wh,
        market_date=data.market_date
    )