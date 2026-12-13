import math
from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field

router = APIRouter(prefix="/digital-twin", tags=["Digital Twin"])

class TwinInputs(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)
    capacity_kwh: float = Field(ge=0.1, le=10000)
    soh_percent: float = Field(gt=0, le=100)
    initial_soc_percent: float = Field(ge=0, le=100)
    power_kw: float = Field(ge=-1000, le=1000)
    efficiency_percent: float = Field(ge=50, le=100)
    ambient_c: float = Field(ge=-50, le=60)
    initial_temperature_c: float = Field(ge=-50, le=100)
    thermal_resistance_c_per_kw: float = Field(gt=0, le=100)
    thermal_capacity_kwh_per_c: float = Field(ge=0.01, le=100)
    duration_minutes: int = Field(ge=5, le=1440)

@router.post("/simulate")
def simulate(data: TwinInputs):
    usable = data.capacity_kwh * data.soh_percent / 100
    energy = usable * data.initial_soc_percent / 100
    temp = data.initial_temperature_c
    eta = data.efficiency_percent / 100
    elapsed = 0
    delivered = 0.0
    points = [{"minute":0,"soc_percent":data.initial_soc_percent,"temperature_c":temp}]
    while elapsed < data.duration_minutes:
        minutes = min(5, data.duration_minutes - elapsed)
        dt = minutes / 60
        # Positive requested power discharges; negative charges.
        requested = data.power_kw
        if requested >= 0:
            actual = min(requested, energy * eta / dt)
            change = -actual / eta * dt
            heat = actual * (1 / eta - 1)
        else:
            actual = -min(-requested, (usable-energy) / eta / dt)
            change = -actual * eta * dt
            heat = -actual * (1-eta)
        energy = min(usable, max(0.0, energy + change))
        delivered += actual * dt
        r = data.thermal_resistance_c_per_kw
        c = data.thermal_capacity_kwh_per_c
        equilibrium = data.ambient_c + heat * r
        temp = equilibrium + (temp-equilibrium) * math.exp(-dt/(r*c))
        elapsed += minutes
        points.append({"minute":elapsed,"soc_percent":100*energy/usable,"temperature_c":temp})
    return {"usable_capacity_kwh":usable,"net_delivered_energy_kwh":delivered,
            "final_soc_percent":points[-1]["soc_percent"],"final_temperature_c":temp,
            "points":points,"assessment":"Illustrative lumped energy/thermal model; not calibrated or connected to live telemetry."}
