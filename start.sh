#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:/opt/anaconda3/bin:$PATH"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is not installed or not in PATH."
  exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm is not installed or not in PATH."
  exit 1
fi

if [ ! -d "$SCRIPT_DIR/backend/node_modules" ]; then
  echo "Installing backend dependencies..."
  (cd "$SCRIPT_DIR/backend" && npm install)
fi

if [ ! -d "$SCRIPT_DIR/frontend/node_modules" ]; then
  echo "Installing frontend dependencies..."
  (cd "$SCRIPT_DIR/frontend" && npm install)
fi

stop_port() {
  local port="$1"
  if command -v lsof >/dev/null 2>&1; then
    local pids
    pids="$(lsof -ti :"$port" 2>/dev/null || true)"
    if [ -n "$pids" ]; then
      echo "Port $port is already in use; stopping existing process ($pids)..."
      kill $pids 2>/dev/null || true
      sleep 1
    fi
  fi
}

cleanup() {
  echo ""
  echo "Stopping LensBite servers..."
  for pid in "${BACKEND_PID:-}" "${FRONTEND_PID:-}"; do
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
    fi
  done
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

stop_port 5050
stop_port 3000

echo "Starting LensBite Backend (http://localhost:5050)..."
(cd "$SCRIPT_DIR/backend" && exec node src/server.js) &
BACKEND_PID=$!

echo "Starting LensBite Frontend (http://localhost:3000)..."
if [ -x "$SCRIPT_DIR/frontend/node_modules/.bin/vite" ]; then
  (cd "$SCRIPT_DIR/frontend" && exec "$SCRIPT_DIR/frontend/node_modules/.bin/vite" --host 0.0.0.0 --port 3000) &
else
  (cd "$SCRIPT_DIR/frontend" && exec npm run dev -- --host 0.0.0.0 --port 3000) &
fi
FRONTEND_PID=$!

echo ""
echo "LensBite is starting:"
echo "  Frontend: http://localhost:3000/"
echo "  Library:  http://localhost:3000/library"
echo "  Backend:  http://localhost:5050/api/health"
echo "Press Ctrl+C to stop both servers."

wait "$BACKEND_PID" "$FRONTEND_PID"
