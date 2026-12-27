@echo off
cd /d "%~dp0"
echo Open http://localhost:8000 in your browser.
where py >nul 2>&1
if %errorlevel% equ 0 (
  py -3 -m http.server 8000 --directory dist
) else (
  python -m http.server 8000 --directory dist
)
pause
