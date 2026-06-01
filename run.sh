#!/bin/bash
# TriageDesk — start backend + frontend, fully detached

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_PORT=8000
FRONTEND_PORT=8888
UVICORN_BIN="/home/ubuntu/.local/bin/uvicorn"

pkill -9 -f "uvicorn main:app" 2>/dev/null || true
pkill -9 -f "http.server 8888" 2>/dev/null || true
sleep 1

# Start backend fully detached
cd "$ROOT"
setsid nohup "$UVICORN_BIN" main:app --host 0.0.0.0 --port $BACKEND_PORT \
  </dev/null >>/tmp/triagedesk-backend.log 2>&1 &
BACKEND_PID=$!
disown

# Start frontend fully detached
cd "$ROOT/frontend"
setsid nohup python3 -m http.server $FRONTEND_PORT --bind 0.0.0.0 \
  </dev/null >>/tmp/triagedesk-frontend.log 2>&1 &
FRONTEND_PID=$!
disown

sleep 3

# Verify
ALIVE=0
if kill -0 $BACKEND_PID 2>/dev/null; then
  ALIVE=$((ALIVE+1))
  echo "✓ backend  PID=$BACKEND_PID port=$BACKEND_PORT"
else
  echo "✗ backend  FAILED to start (check /tmp/triagedesk-backend.log)"
fi

if kill -0 $FRONTEND_PID 2>/dev/null; then
  ALIVE=$((ALIVE+1))
  echo "✓ frontend PID=$FRONTEND_PID port=$FRONTEND_PORT"
else
  echo "✗ frontend FAILED to start (check /tmp/triagedesk-frontend.log)"
fi

echo "$BACKEND_PID" > /tmp/triagedesk.backend.pid
echo "$FRONTEND_PID" > /tmp/triagedesk.frontend.pid

if [ $ALIVE -eq 2 ]; then
  EXT_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
  echo ""
  echo "Frontend:  http://$EXT_IP:$FRONTEND_PORT"
  echo "Backend:   http://$EXT_IP:$BACKEND_PORT"
fi
