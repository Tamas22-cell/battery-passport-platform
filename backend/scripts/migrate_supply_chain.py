from sqlalchemy import inspect
from backend.app.database import engine
from backend.app.models import BatteryMaterialLot

def migrate():
    if engine is None:
        raise RuntimeError("Database not configured")
    if not inspect(engine).has_table("batteries"):
        raise RuntimeError("Battery table does not exist")
    BatteryMaterialLot.__table__.create(bind=engine, checkfirst=True)
    print("Supply chain migration successful")

if __name__ == "__main__":
    migrate()
