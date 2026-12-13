#!/usr/bin/env bash
set -e

python -m backend.scripts.migrate_supply_chain

python -m backend.app.event_listener &

exec uvicorn backend.app.main:app \
    --host 0.0.0.0 \
    --port "${PORT:-8000}"
    