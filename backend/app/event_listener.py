import os
import time
import logging
import argparse

from fastapi import HTTPException

from .main import w3, contract, verify_battery_metadata
from .sync import sync_battery
from .database import SessionLocal
from .models import SyncCheckpoint


# ==========================================
# LISTENER CONFIGURATION
# ==========================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("battery_listener")

POLL_INTERVAL = 15
CONFIRMATIONS = 6
BLOCK_BATCH_SIZE = 100


# ==========================================
# LOAD CHECKPOINT
# ==========================================

def load_checkpoint():

    with SessionLocal() as db:

        checkpoint = db.query(SyncCheckpoint).filter_by(
            chain_id=w3.eth.chain_id,
            contract_address=contract.address
        ).first()

        if checkpoint:
            return checkpoint.last_processed_block + 1

    return int(
        os.getenv(
            "SYNC_START_BLOCK",
            str(max(0, w3.eth.block_number - 100))
        )
    )


# ==========================================
# SAVE CHECKPOINT
# ==========================================

def save_checkpoint(block_number):

    with SessionLocal() as db:

        checkpoint = db.query(SyncCheckpoint).filter_by(
            chain_id=w3.eth.chain_id,
            contract_address=contract.address
        ).first()

        if checkpoint:

            checkpoint.last_processed_block = block_number

        else:

            checkpoint = SyncCheckpoint(
                chain_id=w3.eth.chain_id,
                contract_address=contract.address,
                last_processed_block=block_number
            )

            db.add(checkpoint)

        db.commit()

    logger.info(
        "Checkpoint saved: %s",
        block_number
    )


# ==========================================
# AUTOMATIC METADATA VERIFICATION
# ==========================================

def verify_metadata(battery_id):

    try:

        result = verify_battery_metadata(battery_id)

        if not result.get("database_updated"):
            raise RuntimeError(
                "Verification status not persisted"
            )

        if result["verified"]:

            logger.info(
                "Battery VERIFIED: %s",
                battery_id
            )

        else:

            logger.warning(
                "Battery hash mismatch: %s",
                battery_id
            )

        return result

    except HTTPException as exc:

        if exc.status_code == 422:

            logger.warning(
                "Invalid IPFS metadata: %s",
                battery_id
            )

            return {
                "battery_id": battery_id,
                "verified": False,
                "reason": str(exc.detail)
            }

        logger.error(
            "Verification failed: %s | %s",
            battery_id,
            exc.detail
        )

        raise


# ==========================================
# PROCESS BLOCKCHAIN EVENTS
# ==========================================

def process_events(from_block, to_block):

    events = contract.events.BatteryRegistered().get_logs(
        from_block=from_block,
        to_block=to_block
    )

    for event in events:

        battery_id = w3.to_hex(
            event["args"]["batteryId"]
        )

        logger.info(
            "Battery registration detected: %s",
            battery_id
        )

        result = sync_battery(battery_id)

        logger.info(
            "Battery sync: %s",
            result
        )

        verification = verify_metadata(battery_id)

        logger.info(
            "Metadata verification: %s",
            verification
        )


# ==========================================
# SINGLE SYNC CYCLE
# ==========================================

def sync_cycle(start_block):

    latest_block = (
        w3.eth.block_number - CONFIRMATIONS
    )

    if start_block > latest_block:

        logger.info("No new confirmed blocks")

        return start_block

    while start_block <= latest_block:

        end_block = min(
            start_block + BLOCK_BATCH_SIZE - 1,
            latest_block
        )

        process_events(start_block, end_block)

        save_checkpoint(end_block)

        logger.info(
            "Processed blocks %s - %s",
            start_block,
            end_block
        )

        start_block = end_block + 1

    return start_block


# ==========================================
# START EVENT LISTENER
# ==========================================

def start_listener(once=False):

    if not w3.is_connected():
        raise RuntimeError("Blockchain unavailable")

    if SessionLocal is None:
        raise RuntimeError("Database not configured")

    start_block = load_checkpoint()

    logger.info("Battery event listener started")
    logger.info("Chain ID: %s", w3.eth.chain_id)
    logger.info("Contract: %s", contract.address)
    logger.info("Starting block: %s", start_block)

    if once:

        logger.info("Single-run mode enabled")

        sync_cycle(start_block)

        logger.info("Synchronization completed successfully")

        return

    while True:

        try:

            start_block = sync_cycle(start_block)

        except Exception:

            logger.exception(
                "Synchronization error - retry scheduled"
            )

        time.sleep(POLL_INTERVAL)


# ==========================================
# MAIN ENTRY POINT
# ==========================================

if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--once",
        action="store_true",
        help="Run synchronization once and exit"
    )

    args = parser.parse_args()

    try:

        start_listener(once=args.once)

    except KeyboardInterrupt:

        logger.info(
            "Battery event listener stopped"
        )