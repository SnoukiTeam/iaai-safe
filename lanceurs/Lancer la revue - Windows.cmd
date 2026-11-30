@echo off
rem Double-cliquez sur ce fichier : il ouvre une invite dans ce dossier et lance la revue de ce PC.
rem Lecture seule, aucun acces reseau. Il lance uniquement collecte_poste_windows.ps1 (a cote de lui),
rem avec PowerShell fourni par Windows. -ExecutionPolicy Bypass ne vaut que pour ce lancement.
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0collecte_poste_windows.ps1" --guide
echo.
pause
