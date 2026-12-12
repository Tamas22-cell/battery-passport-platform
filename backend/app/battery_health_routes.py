from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from .battery_health import BatteryHealthEngine

router = APIRouter(
    prefix="/battery-health",
    tags=["Battery Health Analytics"]
)


class BatteryHealthRequest(BaseModel):
    design_capacity_wh: float = Field(gt=0, allow_inf_nan=False)
    current_capacity_wh: float = Field(gt=0, allow_inf_nan=False)
    remaining_energy_wh: float = Field(ge=0, allow_inf_nan=False)


@router.get("/status")
def health_status():
    return {
        "engine": "Battery Health Analytics",
        "version": BatteryHealthEngine.VERSION,
        "status": "online",
        "mode": "capacity_based"
    }


@router.post("/assess")
def assess_health(data: BatteryHealthRequest):
    try:
        return BatteryHealthEngine.assess(
            design_capacity_wh=data.design_capacity_wh,
            current_capacity_wh=data.current_capacity_wh,
            remaining_energy_wh=data.remaining_energy_wh
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc
