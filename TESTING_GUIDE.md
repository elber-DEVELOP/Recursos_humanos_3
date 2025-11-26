# Guía de Pruebas - API Recursos Humanos

## 🧪 Escenarios de Prueba

### 1. Autenticación

#### ✅ Caso 1.1: Login exitoso como administrador
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"admin123\"}"
```
**Resultado esperado:** Status 200, token JWT

#### ✅ Caso 1.2: Login exitoso como docente
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"docente@recursoshumanos.com\",\"password\":\"docente123\"}"
```
**Resultado esperado:** Status 200, token JWT

#### ❌ Caso 1.3: Login con credenciales incorrectas
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"wrongpassword\"}"
```
**Resultado esperado:** Status 401, mensaje "Credenciales inválidas"

---

### 2. Autorización - Rol Administrador

#### ✅ Caso 2.1: Administrador puede crear usuarios
1. Login como administrador y guardar token
2. Crear usuario:
```bash
curl -X POST http://localhost:3000/api/users ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_ADMIN>" ^
  -d "{\"tipo_identificacion\":\"CC\",\"numero_identificacion\":\"1234567890\",\"nombres\":\"Test\",\"apellidos\":\"User\",\"email\":\"test@test.com\",\"password\":\"test123\",\"rol\":\"docente\"}"
```
**Resultado esperado:** Status 201, usuario creado

#### ✅ Caso 2.2: Administrador puede listar usuarios
```bash
curl -X GET http://localhost:3000/api/users ^
  -H "Authorization: Bearer <TOKEN_ADMIN>"
```
**Resultado esperado:** Status 200, lista de usuarios

#### ✅ Caso 2.3: Administrador puede crear inventarios
```bash
curl -X POST http://localhost:3000/api/inventarios ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_ADMIN>" ^
  -d "{\"codigo\":\"EQ-TEST\",\"nombre\":\"Equipo Test\",\"descripcion\":\"Prueba\",\"estado_id\":1,\"marca_id\":1,\"tipo_equipo_id\":1,\"fecha_adquisicion\":\"2024-11-25\"}"
```
**Resultado esperado:** Status 201, inventario creado

#### ✅ Caso 2.4: Administrador puede crear estados
```bash
curl -X POST http://localhost:3000/api/estados-equipos ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_ADMIN>" ^
  -d "{\"nombre\":\"Test Estado\",\"descripcion\":\"Estado de prueba\"}"
```
**Resultado esperado:** Status 201, estado creado

#### ✅ Caso 2.5: Administrador puede crear marcas
```bash
curl -X POST http://localhost:3000/api/marcas ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_ADMIN>" ^
  -d "{\"nombre\":\"Test Marca\",\"descripcion\":\"Marca de prueba\"}"
```
**Resultado esperado:** Status 201, marca creada

#### ✅ Caso 2.6: Administrador puede crear tipos de equipos
```bash
curl -X POST http://localhost:3000/api/tipos-equipos ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_ADMIN>" ^
  -d "{\"nombre\":\"Test Tipo\",\"descripcion\":\"Tipo de prueba\"}"
```
**Resultado esperado:** Status 201, tipo creado

---

### 3. Autorización - Rol Docente

#### ✅ Caso 3.1: Docente puede listar inventarios
```bash
curl -X GET http://localhost:3000/api/inventarios ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>"
```
**Resultado esperado:** Status 200, lista de inventarios

#### ❌ Caso 3.2: Docente NO puede crear inventarios
```bash
curl -X POST http://localhost:3000/api/inventarios ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>" ^
  -d "{\"codigo\":\"EQ-FAIL\",\"nombre\":\"Fallo\"}"
```
**Resultado esperado:** Status 403, "Acceso denegado. Se requiere rol de administrador."

#### ❌ Caso 3.3: Docente NO puede listar usuarios
```bash
curl -X GET http://localhost:3000/api/users ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>"
```
**Resultado esperado:** Status 403, "Acceso denegado"

#### ❌ Caso 3.4: Docente NO puede crear estados
```bash
curl -X POST http://localhost:3000/api/estados-equipos ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>" ^
  -d "{\"nombre\":\"Fallo\"}"
```
**Resultado esperado:** Status 403, "Acceso denegado"

#### ❌ Caso 3.5: Docente NO puede crear marcas
```bash
curl -X POST http://localhost:3000/api/marcas ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>" ^
  -d "{\"nombre\":\"Fallo\"}"
```
**Resultado esperado:** Status 403, "Acceso denegado"

#### ❌ Caso 3.6: Docente NO puede crear tipos de equipos
```bash
curl -X POST http://localhost:3000/api/tipos-equipos ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>" ^
  -d "{\"nombre\":\"Fallo\"}"
```
**Resultado esperado:** Status 403, "Acceso denegado"

---

### 4. Validación de Token

#### ❌ Caso 4.1: Acceso sin token
```bash
curl -X GET http://localhost:3000/api/inventarios
```
**Resultado esperado:** Status 403, "Token no proporcionado"

#### ❌ Caso 4.2: Token inválido
```bash
curl -X GET http://localhost:3000/api/inventarios ^
  -H "Authorization: Bearer token_invalido_123"
```
**Resultado esperado:** Status 401, "Token inválido o expirado"

---

## 📊 Matriz de Permisos

| Endpoint | Administrador | Docente | Sin Auth |
|----------|--------------|---------|----------|
| POST /api/auth/login | ✅ | ✅ | ✅ |
| GET /api/auth/profile | ✅ | ✅ | ❌ |
| POST /api/users | ✅ | ❌ | ❌ |
| GET /api/users | ✅ | ❌ | ❌ |
| PUT /api/users/:id | ✅ | ❌ | ❌ |
| DELETE /api/users/:id | ✅ | ❌ | ❌ |
| GET /api/inventarios | ✅ | ✅ | ❌ |
| POST /api/inventarios | ✅ | ❌ | ❌ |
| PUT /api/inventarios/:id | ✅ | ❌ | ❌ |
| DELETE /api/inventarios/:id | ✅ | ❌ | ❌ |
| GET /api/estados-equipos | ✅ | ❌ | ❌ |
| POST /api/estados-equipos | ✅ | ❌ | ❌ |
| GET /api/marcas | ✅ | ❌ | ❌ |
| POST /api/marcas | ✅ | ❌ | ❌ |
| GET /api/tipos-equipos | ✅ | ❌ | ❌ |
| POST /api/tipos-equipos | ✅ | ❌ | ❌ |

---

## 🎬 Script de Prueba Completo

Guarda este script como `test-api.bat` para Windows:

```batch
@echo off
echo ========================================
echo Pruebas API Recursos Humanos
echo ========================================
echo.

echo [1/10] Login Administrador...
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"admin123\"}"
echo.
echo.

echo [2/10] Login Docente...
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"docente@recursoshumanos.com\",\"password\":\"docente123\"}"
echo.
echo.

echo [3/10] Login Fallido...
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"wrong\"}"
echo.
echo.

echo Ahora copia el token del administrador y ejecuta los siguientes comandos manualmente...
pause
```

---

## ✅ Checklist de Validación

- [ ] El login devuelve un token JWT válido
- [ ] El token contiene la información del usuario (id, email, rol)
- [ ] El token expira después del tiempo configurado
- [ ] Las contraseñas se guardan encriptadas en la base de datos
- [ ] El administrador puede acceder a todos los endpoints
- [ ] El docente solo puede listar inventarios
- [ ] El docente no puede crear, editar o eliminar recursos
- [ ] Los endpoints protegidos rechazan peticiones sin token
- [ ] Los endpoints protegidos rechazan tokens inválidos
- [ ] Los roles se validan correctamente en cada endpoint
