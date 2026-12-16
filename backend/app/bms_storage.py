import asyncio
import logging
import time
from sqlalchemy import MetaData, Table, Column, BigInteger, JSON, select, delete
from sqlalchemy.dialects.postgresql import insert
from fastapi import HTTPException, Query
from .database import engine
from .bms_routes import router, sample

metadata = MetaData()
table = Table("bms_telemetry", metadata,
              Column("timestamp", BigInteger, primary_key=True),
              Column("payload", JSON, nullable=False))
logger = logging.getLogger(__name__)

def collect():
    if engine is None:
        return
    ts = int(time.time()) // 60 * 60
    with engine.begin() as conn:
        metadata.create_all(conn)
        conn.execute(insert(table).values(timestamp=ts, payload=sample(ts).model_dump()).on_conflict_do_nothing())
        conn.execute(delete(table).where(table.c.timestamp < ts - 86400))

async def collector():
    while True:
        try:
            await asyncio.to_thread(collect)
        except Exception:
            logger.warning("BMS history collection unavailable")
        await asyncio.sleep(60)

@router.get("/history")
def history(hours: int = Query(1, ge=1, le=24)):
    if engine is None:
        raise HTTPException(503, "History unavailable")
    try:
        with engine.connect() as conn:
            rows = conn.execute(select(table.c.payload).where(table.c.timestamp >= int(time.time())-hours*3600).order_by(table.c.timestamp).limit(1441))
            return {"source":"simulation", "samples":[row[0] for row in rows]}
    except Exception:
        raise HTTPException(503, "History unavailable") from None

def install(app):
    @app.on_event("startup")
    async def start_bms():
        app.state.bms_task = asyncio.create_task(collector())

    @app.on_event("shutdown")
    async def stop_bms():
        task = getattr(app.state, "bms_task", None)
        if task:
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass
