@echo off
setlocal
title FERREPLAZA GARABITO - Lanzador
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0orchestrator.ps1"
if errorlevel 1 (
  echo.
  echo El orquestador finalizo con errores.
  pause
)
