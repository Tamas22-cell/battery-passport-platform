import pytest
from fastapi import HTTPException
from app import bms_storage

def test_missing_database(monkeypatch):
    monkeypatch.setattr(bms_storage, "engine", None)
    assert bms_storage.collect() is None
    with pytest.raises(HTTPException) as exc:
        bms_storage.history(1)
    assert exc.value.status_code == 503

def test_isolated_table():
    assert list(bms_storage.metadata.tables) == ["bms_telemetry"]
    assert bms_storage.table.c.timestamp.primary_key
