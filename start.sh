#!/bin/bash
# TriageDesk — start backend (frontend served from same port)

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
PORT="${PORT:-8000}"

PIDS=()

cleanup() {
  echo ""
  echo "Shutting down..."
  for pid in "${PIDS[@]}"; do
    kill "$pid" 2>/dev/null || true
  done
  pkill -f "uvicorn main:app" 2>/dev/null || true
  echo "Done."
}
trap cleanup EXIT INT TERM

stop_existing() {
  pkill -f "uvicorn main:app" 2>/dev/null || true
  sleep 1
}

start_detached() {
  local cmd="$1"
  local logfile="$2"
  setsid bash -c "$cmd" </dev/null >"$logfile" 2>&1 &
  echo $!
}

stop_existing

echo "Starting backend on 0.0.0.0:${PORT}..."
cd "$ROOT"
BACKEND_PID=$(start_detached "uvicorn main:app --host 0.0.0.0 --port ${PORT}" /tmp/triagedesk-backend.log)
PIDS+=("$BACKEND_PID")
echo "  backend PID: $BACKEND_PID"

sleep 2

BACKEND_OK=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:${PORT}/health" 2>/dev/null || echo "000")

EXT_IP=$(hostname -I 2>/dev/null | awk '{print $1}')
[ -z "$EXT_IP" ] && EXT_IP=$(curl -s ifconfig.me 2>/dev/null || echo "your-server-ip")

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║  TriageDesk is running                              ║"
echo "╠══════════════════════════════════════════════════════╣"
printf "║  Frontend   →  http://%s:%-5s  [%s]   ║\n" "$EXT_IP" "$PORT" "✓"
printf "║  API        →  http://%s:%-5s                  ║\n" "$EXT_IP" "$PORT"
printf "║  API docs   →  http://%s:%s/docs              ║\n" "$EXT_IP" "$PORT"
printf "║  Health     →  http://%s:%s/health            ║\n" "$EXT_IP" "$PORT"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Local:   http://localhost:${PORT}                        ║"
echo "╠══════════════════════════════════════════════════════╣"
echo "║  Logs:    tail -f /tmp/triagedesk-backend.log       ║"
echo "║  Stop:    Ctrl+C                                    ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

tail -f /tmp/triagedesk-backend.log
