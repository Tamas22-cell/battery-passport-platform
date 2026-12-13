from app.database import engine
from app.models import BatteryLifecycleEvent
from sqlalchemy import inspect


def migrate():
    if engine is None:
        raise RuntimeError("Database not configured")

    if not inspect(engine).has_table("batteries"):
        raise RuntimeError("Battery table does not exist")

    BatteryLifecycleEvent.__table__.create(
        bind=engine,
        checkfirst=True
    )

    print("Lifecycle migration successful")


if __name__ == "__main__":
    migrate()
