@echo off
setlocal
set "APP_ROOT=%~dp0"
cd /d "%APP_ROOT%"

if not exist ".venv" (
    py -3 -m venv .venv
)

call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

set "PY_EXE=%APP_ROOT%.venv\Scripts\python.exe"
set "ICON_PATH=%APP_ROOT%Логотип.ico"
set "SHORTCUT_PATH=%USERPROFILE%\Desktop\Task Tracker.lnk"
set "VBS_PATH=%APP_ROOT%start_hidden.vbs"

powershell -NoProfile -Command "$wshell = New-Object -ComObject WScript.Shell; $shortcut = $wshell.CreateShortcut('%SHORTCUT_PATH%'); $shortcut.TargetPath = 'wscript.exe'; $shortcut.Arguments = '"%VBS_PATH%"'; $shortcut.WorkingDirectory = '%APP_ROOT%'; $shortcut.IconLocation = '%ICON_PATH%'; $shortcut.Save()"

echo.
echo Dependencies installed successfully.
echo Desktop shortcut created.
echo Use the shortcut to start the app without a terminal window.
