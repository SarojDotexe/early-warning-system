@echo off
setlocal ENABLEDELAYEDEXPANSION
pushd "%~dp0"

echo === Smart Health Surveillance - FAST START ===

REM AI Service (no installs)
start "AI Service" cmd /k "cd /d ai-service ^&^& if exist venv\Scripts\activate.bat (call venv\Scripts\activate.bat) ^&^& python app.py"

REM Backend (no npm install)
start "Backend API" cmd /k "cd /d backend ^&^& npm run dev"

REM Frontend (no npm install)
start "Frontend" cmd /k "cd /d frontend ^&^& npm start"

echo Launched. Close this window.

popd
endlocal

