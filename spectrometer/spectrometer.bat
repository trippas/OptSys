@echo off
rem Opens the spectrometer program. The first time it installs what it needs.
cd /d "%~dp0"
title Espectrometro
if not exist .venv\ready (
    echo Preparando el programa, solo la primera vez...
    py -3 -m venv .venv || goto error
    .venv\Scripts\python -m pip install -q --disable-pip-version-check --only-binary :all: -r requirements.txt || goto error
    echo ok> .venv\ready
)
.venv\Scripts\python -X utf8 -m spectro %*
if errorlevel 1 goto error
exit /b 0
:error
echo.
echo No se pudo abrir. Hace falta Python 3.10 o mas nuevo (python.org) y, la primera vez, internet.
pause
exit /b 1
