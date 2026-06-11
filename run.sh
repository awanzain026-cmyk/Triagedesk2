#!/bin/bash
# TriageDesk — start backend only (frontend served from same port), fully detached

ROOT="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-8000}"
UVICORN_BIN="/home/ubuntu/.local/bin/uvicorn"

pkill -9 -f "uvicorn main:app" 2>/dev/null || true
sleep 1

cd "$ROOT"
setsid nohup "$UVICORN_BIN" main:app --host 0.0.0.0 --port $PORT \
  </dev/null >>/tmp/triagedesk-backend.log 2>&1 &
BACKEND_PID=$!
disown

sleep 3

if kill -0 $BACKEND_PID 2>/dev/null; then
  echo "✓ backend  PID=$BACKEND_PID port=$PORT"
  EXT_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
  echo ""
  echo "Frontend:  http://$EXT_IP:$PORT"
  echo "API docs:  http://$EXT_IP:$PORT/docs"
  echo ""
else
  echo "✗ backend  FAILED to start (check /tmp/triagedesk-backend.log)"
  exit 1
fi

echo "$BACKEND_PID" > /tmp/triagedesk.backend.pid
