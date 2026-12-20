@echo off
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  echo Missing node_modules.
  echo Please run "pnpm install" or "npm install" in this folder first.
  pause
  exit /b 1
)
echo Starting BEAR BEAR CHRISTMAS at http://localhost:5173/
echo Keep this window open while you browse. Press Ctrl+C to stop.
node "node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 5173 --strictPort --open
pause
