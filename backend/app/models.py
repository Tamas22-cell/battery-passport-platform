from sqlalchemy import (
    Column,
    Integer,
    String,
    BigInteger,
    Boolean,
    DateTime,
    UniqueConstraint,
    func
)

from .database import Base


# ==========================================
# BATTERY PASSPORT MODEL
# ==========================================

class Battery(Base):

    __tablename__ = "batteries"

    id = Column(Integer, primary_key=True)

    battery_id = Column(
        String(66),
        unique=True,
        index=True,
        nullable=False
    )

    serial_number = Column(String(100))
    manufacturer = Column(String(200))
    chemistry = Column(String(50))

    capacity_wh = Column(BigInteger)
    manufactured_at = Column(BigInteger)

    metadata_uri = Column(String(500))
    data_hash = Column(String(66))

    contract_address = Column(String(42))
    transaction_hash = Column(String(66))

    chain_id = Column(Integer)

    verified = Column(
        Boolean,
        default=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# ==========================================
# BLOCKCHAIN SYNC CHECKPOINT MODEL
# ==========================================

class SyncCheckpoint(Base):

    __tablename__ = "sync_checkpoints"

    __table_args__ = (
        UniqueConstraint(
            "chain_id",
            "contract_address",
            name="uq_sync_chain_contract"
        ),
    )

    id = Column(Integer, primary_key=True)

    chain_id = Column(
        Integer,
        nullable=False
    )

    contract_address = Column(
        String(42),
        nullable=False
    )

    last_processed_block = Column(
        BigInteger,
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
from sqlalchemy import ForeignKey


class BatteryLifecycleEvent(Base):

    __tablename__ = "battery_lifecycle_events"

    id = Column(Integer, primary_key=True)

    battery_id = Column(
        String(66),
        ForeignKey("batteries.battery_id"),
        nullable=False,
        index=True
    )

    stage = Column(String(50), nullable=False)

    description = Column(String(1000))

    location = Column(String(200))

    actor = Column(String(200))

    transaction_hash = Column(String(66))

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class BatteryMaterialLot(Base):
    __tablename__ = "battery_material_lots"
    __table_args__ = (
        UniqueConstraint("battery_id", "material", "lot_reference", name="uq_battery_material_lot"),
    )
    id = Column(Integer, primary_key=True)
    battery_id = Column(String(66), ForeignKey("batteries.battery_id"), nullable=False, index=True)
    material = Column(String(80), nullable=False)
    lot_reference = Column(String(100), nullable=False)
    origin_country = Column(String(2), nullable=False)
    supplier = Column(String(200), nullable=False)
    evidence_hash = Column(String(66))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
