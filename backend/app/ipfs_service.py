import os
import json
import hashlib
import requests

from pathlib import Path
from dotenv import load_dotenv


load_dotenv()

PINATA_JWT = os.getenv("PINATA_JWT")
PINATA_UPLOAD_URL = "https://uploads.pinata.cloud/v3/files"

METADATA_DIR = (
    Path(__file__).resolve().parents[2]
    / "metadata"
)

METADATA_DIR.mkdir(parents=True, exist_ok=True)


# ==========================================
# CREATE BATTERY METADATA
# ==========================================

def create_metadata(
    serial_number: str,
    manufacturer: str,
    chemistry: str,
    capacity_wh: int,
    manufactured_at: int
):
    return {
        "schema_version": "1.0",
        "serial_number": serial_number,
        "manufacturer": manufacturer,
        "chemistry": chemistry,
        "capacity_wh": capacity_wh,
        "manufactured_at": manufactured_at
    }


# ==========================================
# SERIALIZE METADATA
# ==========================================

def serialize_metadata(metadata: dict):

    return json.dumps(
        metadata,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False
    ).encode("utf-8")


# ==========================================
# GENERATE SHA-256 HASH
# ==========================================

def generate_hash(metadata: dict):

    return "0x" + hashlib.sha256(
        serialize_metadata(metadata)
    ).hexdigest()


# ==========================================
# SAVE LOCAL METADATA
# ==========================================

def save_metadata(metadata: dict):

    data_hash = generate_hash(metadata)

    file_path = METADATA_DIR / (
        data_hash[2:] + ".json"
    )

    file_path.write_bytes(
        serialize_metadata(metadata)
    )

    return {
        "file_path": str(file_path),
        "data_hash": data_hash
    }


# ==========================================
# VERIFY METADATA INTEGRITY
# ==========================================

def verify_metadata(
    metadata: dict,
    expected_hash: str
):

    return (
        generate_hash(metadata)
        == expected_hash.lower()
    )


# ==========================================
# UPLOAD METADATA TO IPFS
# ==========================================

def upload_to_ipfs(metadata: dict):

    if not PINATA_JWT:
        raise RuntimeError(
            "Pinata JWT not configured"
        )

    saved = save_metadata(metadata)

    file_path = Path(saved["file_path"])

    headers = {
        "Authorization": f"Bearer {PINATA_JWT}"
    }

    with file_path.open("rb") as file:

        response = requests.post(
            PINATA_UPLOAD_URL,
            headers=headers,
            files={
                "file": (
                    file_path.name,
                    file,
                    "application/json"
                )
            },
            data={
                "network": "public",
                "name": file_path.name
            },
            timeout=60
        )

    response.raise_for_status()

    result = response.json()["data"]

    cid = result["cid"]

    return {
        "status": "uploaded",
        "cid": cid,
        "metadata_uri": f"ipfs://{cid}",
        "data_hash": saved["data_hash"],
        "file_path": saved["file_path"]
    }