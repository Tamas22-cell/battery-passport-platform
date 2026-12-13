from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field, model_validator

router = APIRouter(prefix="/recycling", tags=["Recycling Management"])

class MaterialInput(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    material: str = Field(min_length=1, max_length=80)
    mass_kg: float = Field(ge=0, le=1e7)
    recovery_pct: float = Field(ge=0, le=100)

class RecyclingInput(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    battery_mass_kg: float = Field(gt=0, le=1e7)
    materials: list[MaterialInput] = Field(min_length=1, max_length=30)

    @model_validator(mode="after")
    def validate_mass_balance(self):
        names = [m.material.strip().casefold() for m in self.materials]
        if not all(names) or len(set(names)) != len(names):
            raise ValueError("Material names must be nonblank and unique")
        if sum(m.mass_kg for m in self.materials) > self.battery_mass_kg + 1e-8:
            raise ValueError("Material masses exceed battery mass")
        return self

@router.post("/calculate")
def calculate(data: RecyclingInput):
    rows = [{"material": m.material.strip(), "input_kg": m.mass_kg,
             "recovery_pct": m.recovery_pct,
             "recovered_kg": m.mass_kg * m.recovery_pct / 100,
             "unrecovered_kg": m.mass_kg * (100-m.recovery_pct) / 100}
            for m in data.materials]
    modeled = sum(r["input_kg"] for r in rows)
    recovered = sum(r["recovered_kg"] for r in rows)
    return {"materials": rows, "modeled_mass_kg": modeled,
            "recovered_kg": recovered,
            "unrecovered_modeled_kg": modeled-recovered,
            "unmodeled_mass_kg": max(0, data.battery_mass_kg-modeled),
            "recovered_share_of_battery_pct": 100*recovered/data.battery_mass_kg,
            "assessment": "Illustrative scenario, not measured recycling efficiency or regulatory certification"}
