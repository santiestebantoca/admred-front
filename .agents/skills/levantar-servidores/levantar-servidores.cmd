@echo off
rem Levanta (o detiene) el backend web2py y el frontend Vite de admred.
rem Uso:
rem   levantar-servidores.cmd          -> arranca lo que falte
rem   levantar-servidores.cmd -stop    -> detiene ambos
rem
rem Se usa .cmd y no .ps1 porque la directiva MachinePolicy=AllSigned de este
rem equipo bloquea los scripts de PowerShell sin firmar.

setlocal EnableExtensions

set "FRONTEND=D:\proyectos\vue-bs\admred"
set "BACKEND=D:\proyectos\web2py"

if /I "%~1"=="-stop" goto stop
if /I "%~1"=="/stop" goto stop

rem --- Backend ---
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 8000 -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }"
if errorlevel 1 (
  echo Backend: ya escucha en 8000.
) else (
  start "Backend web2py (8000)" cmd /k "cd /d %BACKEND% && python web2py.py -a a -i localhost -p 8000 -c ssl/server.crt -k ssl/server.key"
  echo Backend lanzado en 8000.
)

rem --- Frontend ---
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 5173 -ErrorAction SilentlyContinue) { exit 1 } else { exit 0 }"
if errorlevel 1 (
  echo Frontend: ya escucha en 5173.
) else (
  start "Frontend Vite (5173)" cmd /k "cd /d %FRONTEND% && npm run dev"
  echo Frontend lanzado en 5173 ^(el primer arranque puede tardar por mkcert^).
)

echo.
echo Frontend: https://localhost:5173/
echo Backend:  https://localhost:8000/admred
goto :eof

:stop
powershell -NoProfile -Command "$ports=8000,5173; $procs=Get-NetTCPConnection -State Listen -LocalPort $ports -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; if(-not $procs){ Write-Host 'Nada escuchando en 8000/5173.' } else { foreach($p in $procs){ Stop-Process -Id $p -Force -ErrorAction SilentlyContinue; Write-Host ('Detenido PID ' + $p) } }"
goto :eof
