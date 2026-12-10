import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
DATABASE_URL = DATABASE_URL.strip("\"'").strip()

if DATABASE_URL.startswith("DATABASE_URL="):
    DATABASE_URL = DATABASE_URL.split("=", 1)[1]
    DATABASE_URL = DATABASE_URL.strip().strip("\"'")

if DATABASE_URL:

    try:
        url = make_url(DATABASE_URL)
    except Exception:
        raise RuntimeError(
            "DATABASE_URL has invalid format"
        ) from None

    if url.drivername in ("postgres", "postgresql"):
        url = url.set(drivername="postgresql+psycopg")

    engine = create_engine(
        url,
        pool_pre_ping=True,
        pool_recycle=300
    )

    SessionLocal = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False
    )

else:
    engine = None
    SessionLocal = None

Base = declarative_base()


def get_db():

    if SessionLocal is None:
        raise RuntimeError("Database not configured")

    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()