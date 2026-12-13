from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from .battery_rul import BatteryRULEngine

router = APIRouter(
    prefix="/battery-rul",
    tags=["Battery RUL Prediction"]
)


class RULRequest(BaseModel):
    current_soh: float = Field(ge=0, le=100)
    degradation_per_cycle: float = Field(gt=0)
    cycles_per_day: float = Field(gt=0)
    eol_threshold: float = Field(default=80, gt=0, lt=100)


@router.get("/status")
def rul_status():
    return {
        "engine": "Battery RUL Prediction",
        "version": BatteryRULEngine.VERSION,
        "status": "online",
        "model": "linear_degradation",
        "validated": False
    }


@router.post("/predict")
def predict_rul(data: RULRequest):
    try:
        return BatteryRULEngine.predict(
            **data.model_dump()
        )
    except (ValueError, OverflowError) as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc
