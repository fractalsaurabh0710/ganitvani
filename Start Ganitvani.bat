@echo off
rem Double-click to build and start Ganitvani on http://localhost:3000
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and try again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing packages, this happens once...
  call npm install
  if errorlevel 1 ( pause & exit /b 1 )
)
set OPEN=1
call npm start
pause
