from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from .database import get_db
from .models import Battery, BatteryMaterialLot

public_router = APIRouter(prefix="/supply-chain", tags=["Supply Chain"])
admin_router = APIRouter(prefix="/supply-chain", tags=["Supply Chain"])

class MaterialLotRequest(BaseModel):
    material: str = Field(min_length=1, max_length=80)
    lot_reference: str = Field(min_length=1, max_length=100)
    origin_country: str = Field(pattern=r"^[A-Z]{2}$")
    supplier: str = Field(min_length=1, max_length=200)
    evidence_hash: str | None = Field(default=None, pattern=r"^0x[0-9a-fA-F]{64}$")

def require_battery(battery_id: str, db: Session):
    if not db.query(Battery).filter_by(battery_id=battery_id).first():
        raise HTTPException(404, "Battery not found")

@public_router.get("/{battery_id}")
def supply_chain(battery_id: str, db: Session = Depends(get_db)):
    require_battery(battery_id, db)
    rows = db.query(BatteryMaterialLot).filter_by(battery_id=battery_id).order_by(BatteryMaterialLot.id).all()
    return {
        "battery_id": battery_id,
        "lot_count": len(rows),
        "materials": [{"material": r.material, "origin_country": r.origin_country,
                       "evidence_hash": r.evidence_hash,
                       "verification": "not independently verified"} for r in rows],
    }

@admin_router.post("/{battery_id}/lots", status_code=201)
def register_lot(battery_id: str, data: MaterialLotRequest, db: Session = Depends(get_db)):
    require_battery(battery_id, db)
    values = data.model_dump()
    for field in ("material", "lot_reference", "supplier"):
        values[field] = values[field].strip()
        if not values[field]:
            raise HTTPException(422, "Blank material, lot or supplier")
    lot = BatteryMaterialLot(battery_id=battery_id, **values)
    db.add(lot)
    try:
        db.commit()
        db.refresh(lot)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Material lot already exists or battery changed")
    return {"id": lot.id, "battery_id": battery_id, "status": "recorded"}
