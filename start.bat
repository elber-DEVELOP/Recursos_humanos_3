@echo off
echo.
echo ========================================
echo   INICIO RAPIDO - API RECURSOS HUMANOS
echo ========================================
echo.
echo Verificando instalacion...
echo.

if not exist node_modules (
    echo [!] No se encontraron las dependencias instaladas
    echo [*] Ejecutando instalacion automatica...
    echo.
    call install.bat
    echo.
)

if not exist .env (
    echo [!] ADVERTENCIA: No existe archivo .env
    echo [*] Por favor, configura tus credenciales de PostgreSQL
    echo.
    copy .env.example .env
    notepad .env
    echo.
    echo [*] Guardaste los cambios? Presiona cualquier tecla para continuar...
    pause > nul
)

echo.
echo ========================================
echo   INICIANDO SERVIDOR...
echo ========================================
echo.
echo [*] Servidor ejecutandose en http://localhost:3000
echo [*] Presiona Ctrl+C para detener el servidor
echo.

npm start
