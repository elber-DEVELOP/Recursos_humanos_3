@echo off
echo ========================================
echo   INSTALACION API RECURSOS HUMANOS
echo ========================================
echo.

echo [1/5] Instalando dependencias de Node.js...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo al instalar dependencias
    pause
    exit /b 1
)
echo.

echo [2/5] Verificando archivo .env...
if not exist .env (
    echo ADVERTENCIA: No existe archivo .env
    echo Copiando .env.example a .env...
    copy .env.example .env
    echo.
    echo IMPORTANTE: Edita el archivo .env con tus credenciales de PostgreSQL
    echo Presiona cualquier tecla cuando hayas editado el archivo .env...
    pause
)
echo.

echo [3/5] Ejecutando migraciones de base de datos...
call npm run migrate
if %errorlevel% neq 0 (
    echo ERROR: Fallo al ejecutar migraciones
    echo Verifica tu conexion a PostgreSQL y las credenciales en .env
    pause
    exit /b 1
)
echo.

echo [4/5] Poblando base de datos con datos iniciales...
echo Asegurate de definir SEED_ADMIN_PASSWORD y SEED_DOCENTE_PASSWORD en .env
node src/database/seeds/seedData.js
if %errorlevel% neq 0 (
    echo ERROR: Fallo al poblar la base de datos. Revisa las variables SEED_* y las tablas base.
    pause
    exit /b 1
)
echo.

echo ========================================
echo   INSTALACION COMPLETADA EXITOSAMENTE
echo ========================================
echo.
echo Credenciales de acceso:
echo   Administrador:
echo     Email: admin@recursoshumanos.com
echo.
echo   Docente:
echo     Email: docente@recursoshumanos.com
echo.
echo Usa las contrasenas configuradas en SEED_ADMIN_PASSWORD y SEED_DOCENTE_PASSWORD.
echo.
echo Para iniciar el servidor ejecuta:
echo   npm start
echo.
echo O en modo desarrollo:
echo   npm run dev
echo.
pause
