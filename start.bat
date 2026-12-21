@echo off
rem Launch the Performance mortuoria companion (Vite dev server) on Windows.
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Error: Node.js is required ^(v20+^). Install it from https://nodejs.org/
  exit /b 1
)

if not exist node_modules (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 exit /b 1
)

call node server/index.js --dev --open
