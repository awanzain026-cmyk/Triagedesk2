#!/bin/bash
# TriageDesk — start backend + frontend, bound to 0.0.0.0 for external access

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-8888}"

PIDS=()

cleanup() {
  echo ""
  echo "Shutting down..."
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  pkill -f "uvicorn main:app" 2>/dev/null || true
  pkill -f "http.server ${FRONTEND_PORT}" 2>/dev/null || true
  echo "Done."
}
trap cleanup EXIT INT TERM

stop_existing() {
  pkill -f "uvicorn main:app" 2>/dev/null || true
  pkill -f "http.server ${FRONTEND_PORT}" 2>/dev/null || true
  sleep 1
}

start_detached() {
  local cmd="$1"
  local logfile="$2"
  setsid bash -c "$cmd" </dev/null >"$logfile" 2>&1 &
  echo $!
}

stop_existing

echo "Starting backend on 0.0.0.0:${BACKEND_PORT}..."
cd "$ROOT"
BACKEND_PID=$(start_detached "uvicorn main:app --host 0.0.0.0 --port ${BACKEND_PORT}" /tmp/triagedesk-backend.log)
PIDS+=("$BACKEND_PID")
echo "  backend PID: $BACKEND_PID"

echo "Starting frontend on 0.0.0.0:${FRONTEND_PORT}..."
cd "$ROOT/frontend"
FRONTEND_PID=$(start_detached "python3 -m http.server ${FRONTEND_PORT} --bind 0.0.0.0" /tmp/triagedesk-frontend.log)
PIDS+=("$FRONTEND_PID")
echo "  frontend PID: $FRONTEND_PID"

sleep 2

# Verify both are up
BACKEND_OK=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${BACKEND_PORT}/" 2>/dev/null || echo "000")
FRONTEND_OK=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${FRONTEND_PORT}/" 2>/dev/null || echo "000")

# Detect external IP
EXT_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
[ -z "$EXT_IP" ] && EXT_IP=$(curl -s ifconfig.me 2>/dev/null || echo "your-server-ip")

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║  TriageDesk is running                              ║"
echo "╠══════════════════════════════════════════════════════╣"
printf "║  Frontend   →  http://%s:%-5s  [%s]   ║\n" "$EXT_IP" "$FRONTEND_PORT" "$([ "$FRONTEND_OK" = "200" ] && echo "✓" || echo "✗")"
printf "║  Backend    →  http://%s:%-5s  [%s]   ║\n" "$EXT_IP" "$BACKEND_PORT" "$([ "$BACKEND_OK" = "200" ] && echo "✓" || echo "✗")"
printf "║  API docs   →  http://%s:%s/docs              ║\n" "$EXT_IP" "$BACKEND_PORT"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Local:   http://localhost:${FRONTEND_PORT}                    ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Logs:    tail -f /tmp/triagedesk-*.log             ║"
echo "║  Stop:    Ctrl+C  or  kill $BACKEND_PID $FRONTEND_PID        ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# Show live logs from both
tail -f /tmp/triagedesk-backend.log /tmp/triagedesk-frontend.log
