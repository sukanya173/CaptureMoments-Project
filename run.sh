#!/bin/bash
# CaptureMoments — start both backend & frontend
# Usage: bash run.sh
set -e
cd "$(dirname "$0")"

echo "=== Starting Flask backend on :5000 ==="
(cd backend && pip install -q -r requirements.txt && python app.py) &
BACKEND_PID=$!

echo "=== Starting React frontend on :5173 ==="
(cd frontend && npm install && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "CaptureMoments is starting..."
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000/api/health"
echo "Press Ctrl+C to stop."
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait
