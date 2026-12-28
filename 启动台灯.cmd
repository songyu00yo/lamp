@echo off
setlocal
cd /d "%~dp0src-tauri" || exit /b 1
if not exist "target\debug\lamp.exe" (
  cargo build --locked
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
start "" /b "target\debug\lamp.exe" >target\lamp.log 2>&1
