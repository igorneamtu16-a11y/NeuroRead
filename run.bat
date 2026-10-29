@echo off
title NeuroRead — Launching Local Server...
echo ========================================================
echo   Launching NeuroRead Adaptive Reader (Infomatrix)
echo ========================================================
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
