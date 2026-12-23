@echo off
setlocal
cd /d "%~dp0"
set "PET_ELECTRON=%LOCALAPPDATA%\VienviciousPet\runtime\electron.exe"
if not exist "%PET_ELECTRON%" (
  echo The local Electron runtime was not found. See README.md for npm installation.
  pause
  exit /b 1
)
if not exist "%~dp0input.exe" (
  where node >nul 2>nul
  if errorlevel 1 (
    echo Node.js is required to build the input helper. See README.md.
    pause
    exit /b 1
  )
  node "%~dp0build.cjs"
  if errorlevel 1 (
    echo Failed to build the input helper.
    pause
    exit /b 1
  )
)
start "" "%PET_ELECTRON%" "%~dp0."
exit /b 0
