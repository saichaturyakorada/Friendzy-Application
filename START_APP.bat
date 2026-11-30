@echo off
title FRIENDZY
cd /d "%~dp0"
set "PATH=C:\Program Files\nodejs;%PATH%"

if not exist "node_modules" (
  echo Installing packages for the first time...
  npm.cmd install
)

echo.
echo Starting FRIENDZY in your web browser...
echo If the browser does not open, copy the Web address shown below into your browser.
echo Use 127.0.0.1 instead of localhost if the page does not load.
echo Press Ctrl+C in this window to stop the app.
echo.

npm.cmd run web -- --clear %*
pause
