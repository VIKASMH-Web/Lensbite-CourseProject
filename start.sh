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

# Clean up any iCloud conflict folders
rm -rf "$SCRIPT_DIR/backend/node_modules 2" "$SCRIPT_DIR/frontend/node_modules 2" 2>/dev/null || true

# On macOS iCloud Desktop, materialize any evicted (+dataless) project files upfront
if [ "$(uname -s)" = "Darwin" ] && command -v brctl >/dev/null 2>&1; then
  evicted_count="$(find "$SCRIPT_DIR/backend" "$SCRIPT_DIR/frontend" -not -path '*/node_modules*' -not -path '*/dist*' -flags +dataless 2>/dev/null | wc -l | tr -d ' ')"
  if [ "$evicted_count" -gt 0 ]; then
    echo "Downloading $evicted_count iCloud-evicted project file(s)..."
    find "$SCRIPT_DIR/backend" "$SCRIPT_DIR/frontend" -not -path '*/node_modules*' -not -path '*/dist*' -flags +dataless -print0 2>/dev/null | xargs -0 -n 20 brctl download 2>/dev/null || true
  fi
fi

install_deps() {
  local dir="$1"
  local label="$2"
  if [ ! -d "$dir/node_modules" ]; then
    echo "Installing $label dependencies..."
    (cd "$dir" && npm install)
    if [ "$(uname -s)" = "Darwin" ] && [ -d "$dir/node_modules" ] && [ ! -L "$dir/node_modules" ]; then
      rm -rf "$dir/node_modules.nosync"
      mv "$dir/node_modules" "$dir/node_modules.nosync"
      ln -sfn "node_modules.nosync" "$dir/node_modules"
    fi
  fi
}

install_deps "$SCRIPT_DIR/backend" "backend"
install_deps "$SCRIPT_DIR/frontend" "frontend"

stop_port() {
  local port="$1"
  if command -v lsof >/dev/null 2>&1; then
    local pids
    pids="$(lsof -nP -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)"
    if [ -n "$pids" ]; then
      echo "Port $port is already in use; stopping existing process ($pids)..."
      kill $pids 2>/dev/null || true
      for _ in 1 2 3 4 5; do
        lsof -nP -tiTCP:"$port" -sTCP:LISTEN >/dev/null 2>&1 || return 0
        sleep 0.2
      done
      kill -9 $pids 2>/dev/null || true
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

START_TS="$(date +%s)"

echo "Starting LensBite Backend (http://localhost:5050)..."
(cd "$SCRIPT_DIR/backend" && exec node src/server.js) &
BACKEND_PID=$!

echo "Starting LensBite Frontend (http://localhost:3000)..."
if [ -x "$SCRIPT_DIR/frontend/node_modules/.bin/vite" ]; then
  (cd "$SCRIPT_DIR/frontend" && exec "$SCRIPT_DIR/frontend/node_modules/.bin/vite" --port 3000 --host) &
else
  (cd "$SCRIPT_DIR/frontend" && exec npm run dev -- --port 3000 --host) &
fi
FRONTEND_PID=$!

# Print readiness as soon as both endpoints respond
(
  for _ in $(seq 1 40); do
    if curl -sf http://localhost:5050/api/health >/dev/null 2>&1 && curl -sf http://localhost:3000/ >/dev/null 2>&1; then
      elapsed="$(( $(date +%s) - START_TS ))"
      echo ""
      echo "LensBite is ready in ${elapsed}s:"
      echo "  Frontend: http://localhost:3000/"
      echo "  Library:  http://localhost:3000/library"
      echo "  Backend:  http://localhost:5050/api/health"
      echo "Press Ctrl+C to stop both servers."
      exit 0
    fi
    sleep 0.25
  done
) &

wait "$BACKEND_PID" "$FRONTEND_PID"
