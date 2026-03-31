#!/bin/bash
# One-command startup for development

echo "🚀 Starting Resume Architect..."

# Start backend
echo "→ Starting FastAPI backend on :8000"
cd backend
if [ ! -f ".env" ]; then
  echo "⚠️  No .env found — copy backend/.env.example to backend/.env and add your ANTHROPIC_API_KEY"
fi
python -m uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Wait for backend
sleep 2

# Start frontend
echo "→ Starting Next.js frontend on :3000"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Running:"
echo "   Frontend → http://localhost:3000"
echo "   Backend  → http://localhost:8000"
echo "   API docs → http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait and cleanup
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
