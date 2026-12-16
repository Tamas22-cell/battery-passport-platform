import os
import json
import hashlib
import re

from pathlib import Path
from secrets import compare_digest

from fastapi import FastAPI, HTTPException, Security, Depends
from fastapi.security import APIKeyHeader
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel, Field
from web3 import Web3
from dotenv import load_dotenv
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from .database import engine, SessionLocal
from .models import Battery


# ==========================================
# ENVIRONMENT CONFIGURATION
# ==========================================

load_dotenv()

RPC_URL = os.getenv(
    "RPC_URL",
    "http://127.0.0.1:8545"
)

CONTRACT_ADDRESS = os.getenv(
    "CONTRACT_ADDRESS",
    "0x5FbDB2315678afecb367f032d93F642f64180aa3"
)

def normalize_api_key(value: str) -> str:
    value = value.strip()
    if value.startswith("BATTERY_API_KEY="):
        value = value.split("=", 1)[1].strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
        value = value[1:-1].strip()
    return value


API_KEY = normalize_api_key(os.getenv("BATTERY_API_KEY", ""))


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Battery Passport API",
    version="1.3.0",
    description="Blockchain-based Digital Battery Passport"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://battery-passport-platform.vercel.app"
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


# ==========================================
# BLOCKCHAIN CONNECTION
# ==========================================

w3 = Web3(
    Web3.HTTPProvider(RPC_URL)
)

ABI_PATH = (
    Path(__file__).parent
    / "battery_passport_abi.json"
)

with open(ABI_PATH, encoding="utf-8") as file:
    abi = json.load(file)

contract = w3.eth.contract(
    address=Web3.to_checksum_address(CONTRACT_ADDRESS),
    abi=abi
)


# ==========================================
# API KEY SECURITY
# ==========================================

api_key_header = APIKeyHeader(
    name="X-API-Key",
    auto_error=False
)


def require_api_key(
    api_key: str | None = Security(api_key_header)
) -> None:

    if not API_KEY:
        raise HTTPException(
            status_code=503,
            detail="API authentication not configured"
        )

    if not api_key or not compare_digest(
        normalize_api_key(api_key).encode("utf-8"),
        API_KEY.encode("utf-8")
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid API key"
        )


# ==========================================
# PYDANTIC DATA MODEL
# ==========================================

class BatteryRegistration(BaseModel):

    serial_number: str = Field(min_length=1)
    manufacturer: str = Field(min_length=1)
    chemistry: str = Field(min_length=1)
    capacity_wh: int = Field(gt=0)
    manufactured_at: int = Field(gt=0)
    metadata_uri: str
    data_hash: str


# ==========================================
# ROOT ENDPOINT
# ==========================================

@app.get("/")
def root():

    return {
        "project": "Battery Passport Platform",
        "version": "1.3.0"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():

    return {
        "status": "online",
        "blockchain_connected": w3.is_connected()
    }


# ==========================================
# BLOCKCHAIN STATUS
# ==========================================

@app.get("/blockchain/status")
def blockchain_status():

    if not w3.is_connected():
        raise HTTPException(
            503, "Blockchain unavailable"
        )

    return {
        "connected": True,
        "chain_id": w3.eth.chain_id,
        "block_number": w3.eth.block_number,
        "contract_address": contract.address
    }


# ==========================================
# BATTERY COUNT
# ==========================================

@app.get("/batteries/count")
def battery_count():

    if not w3.is_connected():
        raise HTTPException(
            503, "Blockchain unavailable"
        )

    return {
        "total_batteries":
            contract.functions.totalBatteries().call()
    }


# ==========================================
# GET BATTERY PASSPORT
# ==========================================

@app.get("/batteries/{battery_id}")
def get_battery(battery_id: str):

    try:

        identifier = Web3.to_bytes(
            hexstr=battery_id
        )

        if len(identifier) != 32:
            raise ValueError("Invalid battery ID")

    except (ValueError, TypeError):

        raise HTTPException(
            400, "Invalid battery ID"
        )

    if not w3.is_connected():

        raise HTTPException(
            503, "Blockchain unavailable"
        )

    try:

        battery = contract.functions.getBattery(
            identifier
        ).call()

    except Exception as exc:

        if "Battery not found" in str(exc):

            raise HTTPException(
                404, "Battery not found"
            )

        raise HTTPException(
            502, "Blockchain query failed"
        )

    if not battery[7]:

        raise HTTPException(
            404, "Battery not found"
        )

    return {
        "battery_id": Web3.to_hex(identifier),
        "serial_number": battery[0],
        "manufacturer": battery[1],
        "chemistry": battery[2],
        "capacity_wh": battery[3],
        "manufactured_at": battery[4],
        "metadata_uri": battery[5],
        "data_hash": Web3.to_hex(battery[6]),
        "exists": battery[7]
    }


# ==========================================
# VERIFY BATTERY HASH
# ==========================================

@app.post("/batteries/verify")
def verify_battery(
    battery_id: str,
    data_hash: str
):

    try:

        identifier = Web3.to_bytes(
            hexstr=battery_id
        )

        hash_bytes = Web3.to_bytes(
            hexstr=data_hash
        )

        if len(identifier) != 32:
            raise ValueError("Invalid battery ID")

        if len(hash_bytes) != 32:
            raise ValueError("Invalid hash")

    except (ValueError, TypeError):

        raise HTTPException(
            400, "Invalid ID or hash"
        )

    if not w3.is_connected():

        raise HTTPException(
            503, "Blockchain unavailable"
        )

    try:

        verified = contract.functions.verifyBattery(
            identifier,
            hash_bytes
        ).call()

    except Exception:

        raise HTTPException(
            502, "Blockchain verification failed"
        )

    return {
        "battery_id": battery_id,
        "verified": verified
    }


# ==========================================
# REGISTER BATTERY - PROTECTED ENDPOINT
# ==========================================

@app.post(
    "/batteries/register",
    dependencies=[Depends(require_api_key)]
)
def register_battery(data: BatteryRegistration):

    if not w3.is_connected():

        raise HTTPException(
            503, "Blockchain unavailable"
        )

    if w3.eth.chain_id != 31337:

        raise HTTPException(
            403, "Local testing only"
        )

    try:

        hash_bytes = Web3.to_bytes(
            hexstr=data.data_hash
        )

        if len(hash_bytes) != 32:
            raise ValueError("Invalid hash")

        if hash_bytes == bytes(32):
            raise ValueError("Empty hash")

    except (ValueError, TypeError):

        raise HTTPException(
            400, "Invalid data hash"
        )

    try:

        sender = w3.eth.accounts[0]

        tx_hash = contract.functions.registerBattery(
            data.serial_number,
            data.manufacturer,
            data.chemistry,
            data.capacity_wh,
            data.manufactured_at,
            data.metadata_uri,
            hash_bytes
        ).transact({
            "from": sender
        })

        receipt = w3.eth.wait_for_transaction_receipt(
            tx_hash
        )

        if receipt.status != 1:

            raise HTTPException(
                400, "Transaction failed"
            )

        events = (
            contract.events.BatteryRegistered()
            .process_receipt(receipt)
        )

        if not events:

            raise HTTPException(
                502, "Registration event not found"
            )

        return {
            "status": "registered",
            "battery_id": Web3.to_hex(
                events[0]["args"]["batteryId"]
            ),
            "transaction_hash": Web3.to_hex(tx_hash),
            "block_number": receipt.blockNumber,
            "gas_used": receipt.gasUsed
        }

    except HTTPException:

        raise

    except Exception:

        raise HTTPException(
            400, "Battery registration failed"
        )


# ==========================================
# POSTGRESQL DATABASE STATUS
# ==========================================

@app.get("/database/status")
def database_status():

    if engine is None:

        raise HTTPException(
            503, "Database not configured"
        )

    try:

        with engine.connect() as connection:

            connection.execute(
                text("SELECT 1")
            )

    except SQLAlchemyError:

        raise HTTPException(
            503, "Database unavailable"
        )

    return {
        "database": "PostgreSQL",
        "provider": "Neon",
        "connected": True
    }


# ==========================================
# LIST DATABASE BATTERIES
# ==========================================

@app.get("/database/batteries")
def database_batteries():

    if SessionLocal is None:

        raise HTTPException(
            503, "Database not configured"
        )

    try:

        with SessionLocal() as db:

            batteries = db.query(Battery).filter(
                Battery.contract_address == contract.address,
                Battery.chain_id == w3.eth.chain_id
            ).all()

            return [
                {
                    "battery_id": battery.battery_id,
                    "serial_number": battery.serial_number,
                    "manufacturer": battery.manufacturer,
                    "chemistry": battery.chemistry,
                    "capacity_wh": battery.capacity_wh,
                    "manufactured_at": battery.manufactured_at,
                    "metadata_uri": battery.metadata_uri,
                    "data_hash": battery.data_hash,
                    "contract_address": battery.contract_address,
                    "chain_id": battery.chain_id,
                    "verified": battery.verified
                }
                for battery in batteries
            ]

    except SQLAlchemyError:

        raise HTTPException(
            503, "Database query failed"
        )


# ==========================================
# IPFS AND COMPLIANCE ROUTERS
# ==========================================

from .ipfs_routes import router as ipfs_router
from .ipfs_routes import fetch_ipfs
from .compliance_routes import router as compliance_router

app.include_router(ipfs_router)
app.include_router(compliance_router)


# ==========================================
# AUTOMATIC BLOCKCHAIN-IPFS VERIFICATION
# ==========================================

@app.post("/batteries/{battery_id}/verify-metadata")
def verify_battery_metadata(battery_id: str):

    battery = get_battery(battery_id)

    battery_id = battery["battery_id"]

    uri = battery["metadata_uri"]

    expected_hash = battery["data_hash"].lower()

    # Validate IPFS URI

    if not re.fullmatch(
        r"ipfs://(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,120})",
        uri
    ):

        raise HTTPException(
            422, "Invalid IPFS metadata URI"
        )

    # Download IPFS metadata

    cid = uri.removeprefix("ipfs://")

    response = fetch_ipfs(cid)

    # Calculate SHA-256 hash

    actual_hash = (
        "0x" + hashlib.sha256(
            response.content
        ).hexdigest()
    )

    # Compare with blockchain hash

    verified = compare_digest(
        actual_hash,
        expected_hash
    )

    # Validate database connection

    if SessionLocal is None:

        raise HTTPException(
            503, "Database not configured"
        )

    try:

        chain_id = w3.eth.chain_id

    except Exception:

        raise HTTPException(
            503, "Blockchain unavailable"
        )

    # Update Neon PostgreSQL verification status

    try:

        with SessionLocal() as db:

            updated = db.query(Battery).filter(

                Battery.battery_id == battery_id,

                Battery.contract_address == contract.address,

                Battery.chain_id == chain_id,

                Battery.data_hash == expected_hash,

                Battery.metadata_uri == uri

            ).update(
                {"verified": verified},
                synchronize_session=False
            )

            if updated != 1:

                db.rollback()

                raise HTTPException(
                    409,
                    "Exactly one matching indexed battery required"
                )

            db.commit()

    except SQLAlchemyError:

        raise HTTPException(
            503, "Database update failed"
        )

    # Return verification result

    return {
        "battery_id": battery_id,
        "cid": cid,
        "expected_hash": expected_hash,
        "actual_hash": actual_hash,
        "verified": verified,
        "database_updated": True
    }
from .eu_compliance_routes import router as eu_compliance_router

app.include_router(eu_compliance_router)
from .battery_health_routes import router as battery_health_router

app.include_router(battery_health_router)

from .battery_rul_routes import router as battery_rul_router

app.include_router(battery_rul_router)

from .battery_lifecycle_routes import router as battery_lifecycle_router

app.include_router(
    battery_lifecycle_router,
    dependencies=[Depends(require_api_key)]
)

from .battery_lifecycle_routes import public_router as public_lifecycle_router
app.include_router(public_lifecycle_router)

from .supply_chain_routes import public_router as supply_chain_public_router
from .supply_chain_routes import admin_router as supply_chain_admin_router

app.include_router(supply_chain_public_router)
app.include_router(supply_chain_admin_router, dependencies=[Depends(require_api_key)])

from .carbon_routes import router as carbon_router
app.include_router(carbon_router)

from .recycling_routes import router as recycling_router
app.include_router(recycling_router)

from .maintenance_routes import router as maintenance_router
app.include_router(maintenance_router)

from .risk_routes import router as risk_router
app.include_router(risk_router)

from .digital_twin_routes import router as digital_twin_router
app.include_router(digital_twin_router)

from .battery_agent_routes import router as battery_agent_router
app.include_router(battery_agent_router)


@app.get("/listener/status")
def listener_status():
    """Read-only checkpoint progress; not a process heartbeat."""
    from .models import SyncCheckpoint
    from datetime import datetime, timezone

    if SessionLocal is None:
        raise HTTPException(503, "Database not configured")
    try:
        chain_id = w3.eth.chain_id
        confirmed = max(0, w3.eth.block_number - 6)
        with SessionLocal() as db:
            checkpoint = db.query(SyncCheckpoint).filter_by(
                chain_id=chain_id, contract_address=contract.address
            ).first()
            if checkpoint is None:
                return {"status": "waiting", "lag_blocks": None, "last_processed_block": None}
            last = checkpoint.last_processed_block
            updated = checkpoint.updated_at
            age = max(0, (datetime.now(timezone.utc) - updated).total_seconds()) if updated and updated.tzinfo else None
            lag = max(0, confirmed - last)
            return {"status": "caught_up" if lag <= 12 else "lagging",
                    "last_processed_block": last, "confirmed_block": confirmed,
                    "lag_blocks": lag, "checkpoint_age_seconds": age}
    except Exception:
        raise HTTPException(503, "Checkpoint status unavailable")


from .bms_routes import router as bms_router
from .bms_storage import install as install_bms_storage
app.include_router(bms_router)
install_bms_storage(app)

from .ai_health_routes import router as ai_health_router
app.include_router(ai_health_router)

from .quantum_battery_routes import router as quantum_battery_router
app.include_router(quantum_battery_router)
