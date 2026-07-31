@echo off
setlocal
set "APP_ROOT=%~dp0"
cd /d "%APP_ROOT%"

set "PY_EXE=%APP_ROOT%.venv\Scripts\python.exe"
if not exist "%PY_EXE%" (
    echo Virtual environment not found.
    echo Run install_local.bat once.
    pause
    exit /b 1
)

set "TASK_TRACKER_DATA_DIR=%APP_ROOT%data"
for /f %%I in ('powershell -NoProfile -Command "$client = New-Object System.Net.Sockets.TcpClient; try { $client.Connect('127.0.0.1',8000); 'busy' } catch { 'free' } finally { if ($client.Connected) { $client.Dispose() } }"') do set "PORT_STATUS=%%I"

if /I "%PORT_STATUS%"=="busy" (
    echo Server already running at http://127.0.0.1:8000
    exit /b 0
)

"%PY_EXE%" -m uvicorn app.main:app --host 0.0.0.0 --port 8000
