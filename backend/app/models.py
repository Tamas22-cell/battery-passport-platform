from sqlalchemy import (
    Column,
    Integer,
    String,
    BigInteger,
    DateTime,
    Boolean
)
from sqlalchemy.sql import func

from .database import Base


class Battery(Base):

    __tablename__ = "batteries"

    id = Column(Integer, primary_key=True)

    battery_id = Column(
        String(66),
        unique=True,
        nullable=False,
        index=True
    )

    serial_number = Column(String(100), nullable=False)
    manufacturer = Column(String(200), nullable=False)
    chemistry = Column(String(50), nullable=False)
    capacity_wh = Column(BigInteger, nullable=False)
    manufactured_at = Column(BigInteger, nullable=False)

    metadata_uri = Column(String(500))
    data_hash = Column(String(66), nullable=False)

    contract_address = Column(String(42), nullable=False)
    transaction_hash = Column(String(66))
    chain_id = Column(Integer, nullable=False)

    verified = Column(Boolean, default=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )