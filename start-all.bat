@echo off
setlocal ENABLEDELAYEDEXPANSION

REM Smart Health Surveillance - One-click starter (Windows)
REM This script opens three command windows and runs all services.

REM Move to the directory where this script resides (project root)
pushd "%~dp0"

if not exist ai-service (
  echo [ERROR] ai-service directory not found in %CD%
  goto :END
)
if not exist backend (
  echo [ERROR] backend directory not found in %CD%
  goto :END
)
if not exist frontend (
  echo [ERROR] frontend directory not found in %CD%
  goto :END
)

echo === Smart Health Surveillance - one-click startup ===
echo Project root: %CD%
echo.

REM ---------- AI/ML Service (Python Flask) ----------
echo Starting AI/ML Service on port 5001...
start "AI Service" cmd /k "cd /d ai-service ^&^& if not exist venv\Scripts\activate.bat (python -m venv venv) ^&^& call venv\Scripts\activate.bat ^&^& python -m pip install --upgrade pip ^&^& python -m pip install -r requirements.txt ^&^& python app.py"

REM ---------- Backend API (Node/Express) ----------
echo Starting Backend API on port 5000...
start "Backend API" cmd /k "cd /d backend ^&^& npm install ^&^& npm run dev"

REM ---------- Frontend (React) ----------
echo Starting Frontend on port 3000...
start "Frontend" cmd /k "cd /d frontend ^&^& npm install ^&^& npm start"

echo.
echo All services are launching. It can take a minute on first run.
echo - Frontend:  http://localhost:3000
echo - Backend:   http://localhost:5000/health ^| /api/docs
echo - AI/ML:     http://localhost:5001/health ^| /demo-prediction

echo.
echo Demo credentials:
echo - Officer: username=admin  password=admin123
echo - ASHA:    username=asha001 password=asha123
echo - Household code: HH001

echo.
echo Press any key to exit this launcher window (services keep running in their own windows)...
pause >nul

:END
popd
endlocal

