from web3 import Web3

from .main import w3, contract
from .database import SessionLocal
from .models import Battery


def sync_battery(battery_id: str):

    identifier = Web3.to_bytes(hexstr=battery_id)

    if len(identifier) != 32:
        raise ValueError("Invalid battery ID")

    data = contract.functions.getBattery(identifier).call()

    if not data[7]:
        raise ValueError("Battery not found")

    with SessionLocal() as db:

        existing = db.query(Battery).filter(
            Battery.battery_id == battery_id
        ).first()

        if existing:
            return {
                "status": "already_synced",
                "battery_id": battery_id
            }

        battery = Battery(
            battery_id=battery_id,
            serial_number=data[0],
            manufacturer=data[1],
            chemistry=data[2],
            capacity_wh=data[3],
            manufactured_at=data[4],
            metadata_uri=data[5],
            data_hash=Web3.to_hex(data[6]),
            contract_address=contract.address,
            chain_id=w3.eth.chain_id,
            verified=False
        )

        db.add(battery)
        db.commit()

        return {
            "status": "synced",
            "battery_id": battery_id
        }