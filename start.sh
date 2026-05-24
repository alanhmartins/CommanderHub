#!/bin/bash
set -e

echo "Starting CommanderHub..."

# Start backend in background - cd into publish dir so appsettings.json is found
echo "Starting backend API on port 8080..."
(cd /home/runner/workspace/CommanderHub/publish && dotnet CommanderHub.dll) &
BACKEND_PID=$!

# Wait for backend to start
sleep 5

echo "Backend PID: $BACKEND_PID"
echo "Starting frontend on port 5000..."

# Start frontend (this blocks)
cd /home/runner/workspace/frontend && npm run dev
