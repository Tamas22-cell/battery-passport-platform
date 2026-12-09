import os
import time
import logging

from .main import w3, contract
from .sync import sync_battery
from .database import SessionLocal
from .models import SyncCheckpoint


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

    logger.info("Checkpoint saved: %s", block_number)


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

        result = sync_battery(battery_id)

        logger.info("Battery sync: %s", result)


# ==========================================
# START EVENT LISTENER
# ==========================================

def start_listener():

    if not w3.is_connected():
        raise RuntimeError("Blockchain unavailable")

    if SessionLocal is None:
        raise RuntimeError("Database not configured")

    start_block = load_checkpoint()

    logger.info("Battery event listener started")
    logger.info("Starting block: %s", start_block)

    while True:

        try:

            latest_block = (
                w3.eth.block_number - CONFIRMATIONS
            )

            if start_block <= latest_block:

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

        except Exception:
            logger.exception("Synchronization error")

        time.sleep(POLL_INTERVAL)


if __name__ == "__main__":

    try:
        start_listener()

    except KeyboardInterrupt:
        logger.info("Battery event listener stopped")