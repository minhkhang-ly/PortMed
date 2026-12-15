@echo off
chcp 65001 >nul
setlocal
title PortMed Launcher

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"

echo ==================================================
echo   PortMed - Khoi chay Backend va Frontend (Local)
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [LOI] Khong tim thay Node.js. Vui long cai dat Node.js truoc.
    pause
    exit /b 1
)

if not exist "%BACKEND_DIR%\.env" (
    if exist "%BACKEND_DIR%\.env.example" (
        echo [Backend] Tao file .env tu .env.example...
        copy /Y "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env" >nul
    )
)

if not exist "%FRONTEND_DIR%\.env" (
    if exist "%FRONTEND_DIR%\.env.example" (
        echo [Frontend] Tao file .env tu .env.example...
        copy /Y "%FRONTEND_DIR%\.env.example" "%FRONTEND_DIR%\.env" >nul
    )
)

if not exist "%BACKEND_DIR%\node_modules" (
    echo [Backend] Dang cai dat thu vien...
    pushd "%BACKEND_DIR%"
    call npm install
    popd
)

if not exist "%FRONTEND_DIR%\node_modules" (
    echo [Frontend] Dang cai dat thu vien...
    pushd "%FRONTEND_DIR%"
    call npm install
    popd
)

echo [0/2] Kiem tra MySQL (cong 3306)...
netstat -ano | findstr ":3306 " | findstr "LISTENING" >nul 2>&1
if errorlevel 1 (
    if exist "C:\xampp\mysql\bin\mysqld.exe" (
        echo [MySQL] Chua chay - dang tu dong khoi dong MySQL tu XAMPP...
        start "" /B "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone
        timeout /t 3 /nobreak >nul
    ) else (
        echo [CANH BAO] MySQL chua chay tren cong 3306. Hay bat MySQL truoc khi su dung.
    )
) else (
    echo [MySQL] Dang chay tren cong 3306.
)

echo [1/2] Dang mo cua so PortMed Backend (http://localhost:5000)...
start "PortMed Backend (5000)" /D "%BACKEND_DIR%" cmd /k npm run dev

echo [2/2] Dang mo cua so PortMed Frontend (http://localhost:5173)...
start "PortMed Frontend (5173)" /D "%FRONTEND_DIR%" cmd /k npm run dev

echo.
echo Dang doi server khoi dong (3 giay)...
timeout /t 3 /nobreak >nul

echo Mo trinh duyet tai http://localhost:5173 ...
start "" "http://localhost:5173"

echo.
echo Hoan tat!
echo - Frontend : http://localhost:5173
echo - Backend  : http://localhost:5000/api/health
echo (De dung server, dong 2 cua so Backend va Frontend vua mo.)
echo.
pause
endlocal
