# 🚀 Inicio Rápido

## Para Usuarios de Windows

### Opción 1: Instalación y Inicio Automático

1. **Abrir CMD en la carpeta del proyecto**
2. **Ejecutar el instalador:**
   ```cmd
   install.bat
   ```
3. **Iniciar el servidor:**
   ```cmd
   start.bat
   ```

### Opción 2: Instalación Manual

1. **Instalar dependencias:**
   ```cmd
   npm install
   ```

2. **Configurar .env:**
   ```cmd
   copy .env.example .env
   notepad .env
   ```
   
   Editar con tus credenciales de PostgreSQL

3. **Ejecutar migraciones:**
   ```cmd
   npm run migrate
   ```

4. **Poblar base de datos:**
   ```cmd
   node src/database/seeds/seedData.js
   ```

5. **Iniciar servidor:**
   ```cmd
   npm start
   ```

## Probar la API

### 1. Abrir Postman o usar cURL

### 2. Login como Administrador

```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"admin123\"}"
```

### 3. Copiar el token de la respuesta

### 4. Listar inventarios

```bash
curl -X GET http://localhost:3000/api/inventarios ^
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

## 📚 Documentación Completa

Ver `README.md` para documentación completa de todos los endpoints.

## ❓ Problemas Comunes

### Error de conexión a PostgreSQL
- Verificar que PostgreSQL esté ejecutándose
- Verificar credenciales en `.env`
- Verificar que exista la base de datos `Recursos_humanos`

### Error "Token inválido"
- Verificar formato: `Bearer <token>`
- El token expira en 24 horas, obtener uno nuevo

### Puerto 3000 en uso
- Cambiar `PORT=3001` en el archivo `.env`

## 📞 Soporte

Para más información, consultar:
- `README.md` - Documentación completa
- `TESTING_GUIDE.md` - Guía de pruebas
- `VIDEO_SCRIPT.md` - Guion para video explicativo
- `DOCUMENTO_EXPLICATIVO.md` - Documento detallado (alternativa al video)
