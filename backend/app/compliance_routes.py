from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import SQLAlchemyError

from .database import SessionLocal
from .models import Battery
from .compliance_agent import ComplianceAgent


router = APIRouter(
    prefix="/compliance",
    tags=["Compliance Agent"]
)

agent = ComplianceAgent()


@router.get("/status")
def compliance_status():

    return {
        "agent": "Battery Compliance Agent",
        "version": "1.0.0",
        "status": "online",
        "mode": "rule-based"
    }


@router.get("/battery/{battery_id}")
def analyze_battery(battery_id: str):

    if SessionLocal is None:
        raise HTTPException(
            503, "Database not configured"
        )

    try:
        with SessionLocal() as db:

            battery = db.query(Battery).filter_by(
                battery_id=battery_id
            ).first()

            if not battery:
                raise HTTPException(
                    404, "Battery not found"
                )

            data = {
                "battery_id": battery.battery_id,
                "serial_number": battery.serial_number,
                "manufacturer": battery.manufacturer,
                "chemistry": battery.chemistry,
                "capacity_wh": battery.capacity_wh,
                "manufactured_at": battery.manufactured_at,
                "metadata_uri": battery.metadata_uri,
                "data_hash": battery.data_hash,
                "verified": battery.verified
            }

            return agent.analyze(data)

    except SQLAlchemyError:
        raise HTTPException(
            503, "Database query failed"
        )