import os
import re
import hashlib
import requests

from secrets import compare_digest
from fastapi import APIRouter, HTTPException, Security, Depends
from fastapi.security import APIKeyHeader
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from .ipfs_service import create_metadata, upload_to_ipfs


load_dotenv()

router = APIRouter(
    prefix="/ipfs",
    tags=["IPFS Metadata"]
)

GATEWAY_URL = "https://gateway.pinata.cloud/ipfs"

api_key_header = APIKeyHeader(
    name="X-API-Key",
    auto_error=False
)


# ==========================================
# API KEY SECURITY
# ==========================================

def require_api_key(
    api_key: str | None = Security(api_key_header)
):
    expected = os.getenv("BATTERY_API_KEY", "")

    if not expected:
        raise HTTPException(
            503, "API authentication not configured"
        )

    if not api_key or not compare_digest(
        api_key.encode("utf-8"),
        expected.encode("utf-8")
    ):
        raise HTTPException(401, "Invalid API key")


# ==========================================
# REQUEST MODELS
# ==========================================

class MetadataRequest(BaseModel):

    serial_number: str = Field(min_length=1)
    manufacturer: str = Field(min_length=1)
    chemistry: str = Field(min_length=1)
    capacity_wh: int = Field(gt=0)
    manufactured_at: int = Field(gt=0)


class VerificationRequest(BaseModel):

    cid: str
    expected_hash: str = Field(
        pattern=r"^0x[a-fA-F0-9]{64}$"
    )


# ==========================================
# DOWNLOAD IPFS CONTENT
# ==========================================

def fetch_ipfs(cid: str):

    if not re.fullmatch(r"[a-zA-Z0-9]{20,120}", cid):
        raise HTTPException(400, "Invalid CID")

    try:
        response = requests.get(
            f"{GATEWAY_URL}/{cid}",
            timeout=30
        )

        response.raise_for_status()

        return response

    except requests.RequestException:
        raise HTTPException(
            502, "IPFS gateway unavailable"
        )


# ==========================================
# UPLOAD METADATA
# ==========================================

@router.post(
    "/upload",
    dependencies=[Depends(require_api_key)]
)
def upload_metadata(data: MetadataRequest):

    metadata = create_metadata(
        data.serial_number,
        data.manufacturer,
        data.chemistry,
        data.capacity_wh,
        data.manufactured_at
    )

    try:
        result = upload_to_ipfs(metadata)

        return {
            "status": result["status"],
            "cid": result["cid"],
            "metadata_uri": result["metadata_uri"],
            "data_hash": result["data_hash"]
        }

    except (requests.RequestException, RuntimeError):
        raise HTTPException(
            502, "IPFS upload failed"
        )


# ==========================================
# GET METADATA
# ==========================================

@router.get("/metadata/{cid}")
def get_metadata(cid: str):

    response = fetch_ipfs(cid)

    try:
        return response.json()

    except ValueError:
        raise HTTPException(
            422, "Invalid JSON metadata"
        )


# ==========================================
# VERIFY METADATA HASH
# ==========================================

@router.post("/verify")
def verify_ipfs_metadata(data: VerificationRequest):

    response = fetch_ipfs(data.cid)

    actual_hash = (
        "0x" + hashlib.sha256(
            response.content
        ).hexdigest()
    )

    return {
        "cid": data.cid,
        "expected_hash": data.expected_hash,
        "actual_hash": actual_hash,
        "verified": compare_digest(
            actual_hash,
            data.expected_hash.lower()
        )
    }