import pytest
from pydantic import ValidationError
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.database import Base
from app.models import Battery
from app.supply_chain_routes import MaterialLotRequest, register_lot, supply_chain

BATTERY = "0x" + "1" * 64

@pytest.fixture
def db():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        session.add(Battery(battery_id=BATTERY))
        session.commit()
        yield session
    engine.dispose()

def payload(**changes):
    return MaterialLotRequest(**({"material":"Lithium","lot_reference":"LOT-1",
        "origin_country":"AU","supplier":"Demo Supplier"} | changes))

def test_empty(db):
    assert supply_chain(BATTERY, db)["lot_count"] == 0

def test_registration_and_public_projection(db):
    assert register_lot(BATTERY, payload(), db)["status"] == "recorded"
    result = supply_chain(BATTERY, db)
    assert result["lot_count"] == 1
    row = result["materials"][0]
    assert row["origin_country"] == "AU"
    assert row["verification"] == "not independently verified"
    assert "supplier" not in row and "lot_reference" not in row

def test_duplicate(db):
    register_lot(BATTERY, payload(), db)
    with pytest.raises(HTTPException) as exc:
        register_lot(BATTERY, payload(), db)
    assert exc.value.status_code == 409

def test_missing_battery(db):
    with pytest.raises(HTTPException) as exc:
        supply_chain("missing", db)
    assert exc.value.status_code == 404

def test_blank_supplier(db):
    with pytest.raises(HTTPException) as exc:
        register_lot(BATTERY, payload(supplier=" "), db)
    assert exc.value.status_code == 422

@pytest.mark.parametrize("changes", [
    {"origin_country":"Australia"}, {"origin_country":"au"},
    {"evidence_hash":"invalid"}, {"material":""}, {"lot_reference":""},
])
def test_invalid_payload(changes):
    with pytest.raises(ValidationError):
        payload(**changes)
