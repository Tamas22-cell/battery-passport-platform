"""Read-only synthetic BMS telemetry; not hardware measurements."""
import math
import time
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/bms", tags=["BMS Telemetry"])

class Cell(BaseModel):
    cell: int
    voltage_v: float
    temperature_c: float

class Telemetry(BaseModel):
    timestamp: int
    source: str = "simulation"
    soc_percent: float
    soh_percent: float
    current_a: float
    pack_voltage_v: float
    power_kw: float
    imbalance_mv: float
    cells: list[Cell]
    warnings: list[str]

def sample(ts: int) -> Telemetry:
    phase = ts / 120
    cells = [Cell(cell=i+1, voltage_v=round(3.65 + .035*math.sin(phase+i*.4), 3),
                  temperature_c=round(28+2*math.sin(phase+i*.2), 1)) for i in range(12)]
    voltage = sum(c.voltage_v for c in cells)
    current = round(20+5*math.sin(phase), 2)
    imbalance = round((max(c.voltage_v for c in cells)-min(c.voltage_v for c in cells))*1000, 1)
    return Telemetry(timestamp=ts, soc_percent=round(75+5*math.sin(phase/5), 2),
                     soh_percent=95, current_a=current, pack_voltage_v=round(voltage, 3),
                     power_kw=round(voltage*current/1000, 3), imbalance_mv=imbalance,
                     cells=cells, warnings=["Demo cell imbalance above 50 mV"] if imbalance>50 else [])

@router.get("/telemetry", response_model=Telemetry)
def telemetry():
    return sample(int(time.time()))
