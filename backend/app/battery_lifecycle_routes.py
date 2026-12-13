from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from .database import get_db
from .models import Battery, BatteryLifecycleEvent
from .battery_lifecycle import BatteryLifecycleEngine

router = APIRouter(
    prefix="/battery-lifecycle",
    tags=["Battery Lifecycle Management"]
)


class LifecycleEventRequest(BaseModel):
    stage: str = Field(min_length=1, max_length=50)
    description: str = Field(default="", max_length=1000)
    location: str = Field(default="", max_length=200)
    actor: str = Field(default="", max_length=200)


def serialize_event(event):
    return {
        "id": event.id,
        "battery_id": event.battery_id,
        "stage": event.stage,
        "description": event.description,
        "location": event.location,
        "actor": event.actor,
        "created_at": event.created_at,
        "transaction_hash": event.transaction_hash
    }


@router.get("/status")
def lifecycle_status():
    return {
        "engine": "Battery Lifecycle Management",
        "version": BatteryLifecycleEngine.VERSION,
        "status": "online",
        "storage": "PostgreSQL",
        "stages": list(BatteryLifecycleEngine.TRANSITIONS)
    }


@router.get("/{battery_id}")
def get_lifecycle(
    battery_id: str,
    db: Session = Depends(get_db)
):
    battery = db.query(Battery).filter_by(
        battery_id=battery_id
    ).first()

    if battery is None:
        raise HTTPException(404, "Battery not found")

    events = db.query(BatteryLifecycleEvent).filter_by(
        battery_id=battery_id
    ).order_by(BatteryLifecycleEvent.id.asc()).all()

    current = events[-1].stage if events else None

    return {
        "battery_id": battery_id,
        "current_stage": current,
        "allowed_transitions":
            BatteryLifecycleEngine.allowed_transitions(current),
        "event_count": len(events),
        "events": [serialize_event(e) for e in events]
    }


@router.post("/{battery_id}/events", status_code=201)
def create_event(
    battery_id: str,
    data: LifecycleEventRequest,
    db: Session = Depends(get_db)
):
    battery = db.query(Battery).filter_by(
        battery_id=battery_id
    ).with_for_update().first()

    if battery is None:
        raise HTTPException(404, "Battery not found")

    latest = db.query(BatteryLifecycleEvent).filter_by(
        battery_id=battery_id
    ).order_by(BatteryLifecycleEvent.id.desc()).first()

    current = latest.stage if latest else None
    stage = data.stage.strip().upper()

    try:
        BatteryLifecycleEngine.validate_transition(
            current, stage
        )
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc

    event = BatteryLifecycleEvent(
        battery_id=battery_id,
        stage=stage,
        description=data.description,
        location=data.location,
        actor=data.actor
    )

    try:
        db.add(event)
        db.commit()
        db.refresh(event)
    except Exception:
        db.rollback()
        raise HTTPException(500, "Event storage failed")

    return serialize_event(event)


# Public passport projection: no actor, location, description or write access.
public_router = APIRouter(prefix="/public/battery-lifecycle", tags=["Public Battery Lifecycle"])

@public_router.get("/{battery_id}")
def public_lifecycle(battery_id: str, db: Session = Depends(get_db)):
    result = get_lifecycle(battery_id, db)
    return {
        "battery_id": result["battery_id"],
        "current_stage": result["current_stage"],
        "allowed_transitions": [],
        "event_count": result["event_count"],
        "events": [
            {
                "id": event["id"],
                "stage": event["stage"],
                "created_at": event["created_at"],
                "transaction_hash": event["transaction_hash"],
                "description": "",
                "location": "",
                "actor": ""
            }
            for event in result["events"]
        ]
    }
