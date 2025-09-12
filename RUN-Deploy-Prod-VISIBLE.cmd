@echo off
setlocal
start "VR Deploy - Produção (HEAD atual)" cmd /k "%~dp0deploy-prod-from-head.cmd"
