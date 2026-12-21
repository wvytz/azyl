@echo off
chcp 65001 >nul
setlocal

set "LIVE_URL=https://wvytz.github.io/azyl/companion.html"
set "LOCAL_FILE=%~dp0companion.html"

:: Sprawdź Microsoft Edge (wbudowany w każdy Windows 10/11 – tryb bezramkowego widżetu --app)
set "EDGE_EXE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE_EXE%" set "EDGE_EXE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if exist "%EDGE_EXE%" (
    start "" "%EDGE_EXE%" --app="%LIVE_URL%" --window-size=355,445
    exit /b 0
)

:: Alternatywnie Google Chrome
set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME_EXE%" set "CHROME_EXE=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if exist "%CHROME_EXE%" (
    start "" "%CHROME_EXE%" --app="%LIVE_URL%" --window-size=355,445
    exit /b 0
)

:: Fallback – domyślna przeglądarka z plikiem lokalnym
start "" "%LOCAL_FILE%"
