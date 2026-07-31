@echo off
setlocal
set "APP_ROOT=%~dp0"
cd /d "%APP_ROOT%"

echo --------------------------------------------------
echo Installing Task Tracker locally
echo --------------------------------------------------

echo Detecting Python installation...
set "PY_CMD="
for %%P in (py python) do (
    if not defined PY_CMD (
        for /f "delims=" %%Q in ('where %%P 2^>nul') do set "PY_CMD=%%Q"
    )
)
if not defined PY_CMD (
    echo ERROR: Python 3.10+ was not found.
    echo Install Python and rerun install_local.bat.
    pause
    exit /b 1
)

if not exist ".venv\Scripts\python.exe" (
    echo Creating virtual environment...
    "%PY_CMD%" -3 -m venv .venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment.
        pause
        exit /b 1
    )
)

call .venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERROR: Failed to activate virtual environment.
    pause
    exit /b 1
)

echo Installing Python dependencies...
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install Python dependencies.
    pause
    exit /b 1
)

if not exist "frontend" (
    echo ERROR: frontend folder not found.
    pause
    exit /b 1
)

set "NPM_EXE="
for /f "delims=" %%I in ('where npm 2^>nul') do if not defined NPM_EXE set "NPM_EXE=%%I"
if not defined NPM_EXE (
    echo ERROR: npm not found.
    echo Install Node.js and rerun install_local.bat.
    pause
    exit /b 1
)

echo npm found at %NPM_EXE%

set "FRONTEND_DIR=%APP_ROOT%frontend"
cd /d "%FRONTEND_DIR%"
echo Installing frontend dependencies...
if exist package-lock.json (
    call "%NPM_EXE%" ci
) else (
    call "%NPM_EXE%" install
)
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies.
    pause
    exit /b 1
)

echo Frontend dependencies installed.

echo Building frontend...
call "%NPM_EXE%" run build
if errorlevel 1 (
    echo ERROR: Frontend build failed.
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%\dist\index.html" (
    echo ERROR: Frontend build completed but dist\index.html was not created.
    pause
    exit /b 1
)

echo Frontend built successfully.

cd /d "%APP_ROOT%"
set "SHORTCUT_PATH=%USERPROFILE%\Desktop\Task Tracker.lnk"
set "VBS_PATH=%APP_ROOT%start_hidden.vbs"
set "ICON_PATH="
for %%I in ("%APP_ROOT%*.ico") do if not defined ICON_PATH set "ICON_PATH=%%~fI"
if not defined ICON_PATH (
    echo ERROR: Icon file not found in the project root.
    pause
    exit /b 1
)

if exist "%SHORTCUT_PATH%" del "%SHORTCUT_PATH%"

echo Creating desktop shortcut...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$wshell = New-Object -ComObject WScript.Shell; $shortcut = $wshell.CreateShortcut('%SHORTCUT_PATH%'); $shortcut.TargetPath = 'wscript.exe'; $shortcut.Arguments = '"%VBS_PATH%"'; $shortcut.WorkingDirectory = '%APP_ROOT%'; $shortcut.IconLocation = '%ICON_PATH%,0'; $shortcut.Save()"
if errorlevel 1 (
    echo ERROR: Failed to create desktop shortcut.
    pause
    exit /b 1
)

echo.
echo Installation completed successfully.
echo Desktop shortcut created: "%SHORTCUT_PATH%"
echo Starting the application now...
start "Task Tracker" "%SystemRoot%\System32\wscript.exe" "%VBS_PATH%"
echo Waiting for the app to open in your browser...
echo If the browser does not open automatically, open http://127.0.0.1:8000
pause
