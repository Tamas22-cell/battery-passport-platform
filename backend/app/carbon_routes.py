from fastapi import APIRouter
from pydantic import BaseModel, Field, ConfigDict

router = APIRouter(prefix="/carbon-footprint", tags=["Carbon Footprint"])

class CarbonInputs(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    capacity_kwh: float = Field(gt=0, le=1000000)
    materials_kg_co2e: float = Field(ge=0, le=1e12)
    manufacturing_kwh: float = Field(ge=0, le=1e12)
    electricity_kg_co2e_per_kwh: float = Field(ge=0, le=10)
    transport_kg_co2e: float = Field(ge=0, le=1e12)
    end_of_life_kg_co2e: float = Field(ge=0, le=1e12)

@router.post("/calculate")
def calculate(data: CarbonInputs):
    stages = {
        "materials": data.materials_kg_co2e,
        "manufacturing_electricity": data.manufacturing_kwh * data.electricity_kg_co2e_per_kwh,
        "transport": data.transport_kg_co2e,
        "end_of_life": data.end_of_life_kg_co2e,
    }
    total = sum(stages.values())
    return {"stages_kg_co2e": stages, "total_kg_co2e": total,
            "kg_co2e_per_kwh_capacity": total / data.capacity_kwh,
            "assessment": "user-input scenario, not verified LCA or regulatory declaration"}
