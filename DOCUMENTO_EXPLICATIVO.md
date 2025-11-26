# DOCUMENTO EXPLICATIVO - Evidencia de Aprendizaje 3
## Autenticación y Autorización con Node.js y JWT

---

### PORTADA

**Institución:** Institución Universitaria Digital de Antioquia  
**Curso:** PREICA2502B020016 - Desarrollo de Software Seguro  
**Actividad:** S25 - EA3: Autenticación y autorización con NodeJs y JWT  
**Estudiante(s):** [NOMBRE(S) DEL/LOS ESTUDIANTE(S)]  
**Fecha:** 25 de Noviembre de 2025  

---

## INTRODUCCIÓN

El presente documento describe el desarrollo de una API REST implementada con Node.js, Express y PostgreSQL, que incorpora mecanismos de autenticación mediante JSON Web Tokens (JWT) y autorización basada en roles para el sistema de gestión de recursos humanos de la Institución Universitaria Digital de Antioquia.

La aplicación cumple con todos los requerimientos establecidos en la evidencia de aprendizaje, implementando dos roles distintos (administrador y docente) con permisos granulares sobre los diferentes recursos del sistema, garantizando la seguridad mediante encriptación de contraseñas y validación de tokens en cada petición.

### Objetivos

1. Implementar autenticación de usuarios mediante JWT
2. Agregar campos de contraseña encriptada y rol al módulo de usuarios
3. Desarrollar servicios CRUD con validación de roles y tokens
4. Garantizar que solo los administradores puedan crear y modificar recursos
5. Permitir a los docentes únicamente visualizar inventarios

---

## DESARROLLO

### 1. ARQUITECTURA DE LA APLICACIÓN

La aplicación sigue el patrón arquitectónico MVC (Modelo-Vista-Controlador) adaptado para APIs REST, con la siguiente estructura:

#### 1.1 Capa de Modelos (Models)
Encargada de la interacción directa con la base de datos PostgreSQL. Cada modelo representa una entidad del sistema:

- **UserModel:** Gestión de usuarios (funcionarios) con métodos para crear, buscar, actualizar y eliminar usuarios. Incluye encriptación de contraseñas con bcrypt.
- **InventarioModel:** Gestión de inventarios de equipos con relaciones a estados, marcas y tipos.
- **EstadoEquipoModel:** Gestión de estados de equipos (Disponible, En uso, En mantenimiento, etc.)
- **MarcaModel:** Gestión de marcas de equipos (HP, Dell, Lenovo, etc.)
- **TipoEquipoModel:** Gestión de tipos de equipos (Laptop, Desktop, Monitor, etc.)

#### 1.2 Capa de Controladores (Controllers)
Contiene la lógica de negocio y maneja las peticiones HTTP:

- **AuthController:** Maneja autenticación (login) y perfil de usuario
- **UserController:** CRUD de usuarios con validaciones de rol
- **InventarioController:** CRUD de inventarios
- **EstadoEquipoController:** CRUD de estados de equipos
- **MarcaController:** CRUD de marcas
- **TipoEquipoController:** CRUD de tipos de equipos

#### 1.3 Capa de Rutas (Routes)
Define los endpoints de la API y aplica middlewares de autenticación y autorización:

```
/api/auth/login          → POST (Público)
/api/auth/profile        → GET (Autenticado)
/api/users               → CRUD (Solo Administrador)
/api/inventarios         → GET (Admin y Docente), POST/PUT/DELETE (Solo Admin)
/api/estados-equipos     → CRUD (Solo Administrador)
/api/marcas              → CRUD (Solo Administrador)
/api/tipos-equipos       → CRUD (Solo Administrador)
```

#### 1.4 Middlewares
Funciones intermedias que procesan las peticiones:

- **authMiddleware.js:**
  - `verifyToken`: Valida el token JWT en cada petición
  - `isAdmin`: Verifica que el usuario tenga rol de administrador
  - `isDocente`: Verifica que el usuario tenga rol de docente
  
- **errorHandler.js:** Manejo centralizado de errores con respuestas apropiadas

### 2. MODELO DE DATOS

#### 2.1 Tabla funcionarios (usuarios)
Se modificó la tabla existente agregando tres campos esenciales:

```sql
ALTER TABLE funcionarios ADD COLUMN email VARCHAR(255) UNIQUE;
ALTER TABLE funcionarios ADD COLUMN password VARCHAR(255);
ALTER TABLE funcionarios ADD COLUMN rol VARCHAR(50) DEFAULT 'docente';
```

**Campos agregados:**
- `email`: Identificador único para autenticación (VARCHAR, UNIQUE)
- `password`: Contraseña encriptada con bcrypt (VARCHAR 255)
- `rol`: Rol del usuario, valores permitidos: 'administrador' o 'docente' (VARCHAR con CHECK constraint)

**Índices creados:**
- Índice en email para búsquedas rápidas durante el login

**Constraints:**
```sql
ALTER TABLE funcionarios 
ADD CONSTRAINT chk_funcionarios_rol 
CHECK (rol IN ('administrador', 'docente'));
```

#### 2.2 Tablas de Inventario

**inventarios:**
- id (PK), codigo (UNIQUE), nombre, descripcion
- estado_id (FK → estados_equipos)
- marca_id (FK → marcas)
- tipo_equipo_id (FK → tipos_equipos)
- fecha_adquisicion, created_at, updated_at

**estados_equipos:**
- id (PK), nombre (UNIQUE), descripcion, created_at

**marcas:**
- id (PK), nombre (UNIQUE), descripcion, created_at

**tipos_equipos:**
- id (PK), nombre (UNIQUE), descripcion, created_at

### 3. AUTENTICACIÓN CON JWT

#### 3.1 Proceso de Login

El servicio de autenticación se implementó en el endpoint `POST /api/auth/login` y sigue este flujo:

1. **Recepción de credenciales:** El cliente envía email y contraseña en formato JSON
2. **Validación de campos:** Se verifica que ambos campos estén presentes
3. **Búsqueda de usuario:** Se consulta la base de datos por email
4. **Verificación de contraseña:** Se compara la contraseña usando bcrypt.compare()
5. **Generación de token:** Si las credenciales son correctas, se genera un JWT
6. **Respuesta:** Se retorna el token y los datos del usuario (sin la contraseña)

**Código del controlador de autenticación:**

```javascript
static async login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    const user = await UserModel.findByEmail(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    const isPasswordValid = await UserModel.verifyPassword(
      password, 
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        rol: user.rol,
        nombres: user.nombres,
        apellidos: user.apellidos
      },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    res.json({
      success: true,
      message: 'Autenticación exitosa',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          nombres: user.nombres,
          apellidos: user.apellidos,
          rol: user.rol
        }
      }
    });
  } catch (error) {
    next(error);
  }
}
```

#### 3.2 Estructura del Token JWT

El token generado contiene la siguiente información (payload):

```json
{
  "id": 1,
  "email": "admin@recursoshumanos.com",
  "rol": "administrador",
  "nombres": "Admin",
  "apellidos": "Sistema",
  "iat": 1732546800,
  "exp": 1732633200
}
```

**Campos del payload:**
- `id`: ID del usuario en la base de datos
- `email`: Email del usuario
- `rol`: Rol del usuario (administrador/docente)
- `nombres` y `apellidos`: Información del usuario
- `iat`: Fecha de emisión del token
- `exp`: Fecha de expiración (24 horas por defecto)

#### 3.3 Encriptación de Contraseñas

Las contraseñas se encriptan usando bcrypt con 10 rounds antes de guardarse:

```javascript
const hashedPassword = await bcrypt.hash(password, 10);
```

**Ventajas de bcrypt:**
- Protección contra ataques de fuerza bruta (lento por diseño)
- Salt automático generado para cada contraseña
- No reversible (hash unidireccional)
- Estándar de la industria para almacenamiento de contraseñas

### 4. AUTORIZACIÓN BASADA EN ROLES

#### 4.1 Middleware de Verificación de Token

Todas las rutas protegidas pasan por el middleware `verifyToken`:

```javascript
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({
      success: false,
      message: 'Token no proporcionado. Acceso denegado.'
    });
  }

  const bearerToken = token.startsWith('Bearer ') 
    ? token.slice(7) 
    : token;

  try {
    const decoded = jwt.verify(bearerToken, jwtConfig.secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};
```

**Funcionamiento:**
1. Extrae el token del header Authorization
2. Verifica el formato Bearer Token
3. Valida el token con la clave secreta
4. Decodifica el payload y lo agrega a req.user
5. Permite continuar con la petición o retorna error

#### 4.2 Middleware de Rol Administrador

```javascript
const isAdmin = (req, res, next) => {
  if (req.user.rol !== 'administrador') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requiere rol de administrador.'
    });
  }
  next();
};
```

Este middleware se aplica a todas las rutas que requieren permisos de administrador.

#### 4.3 Matriz de Permisos

| Recurso | Operación | Administrador | Docente | Público |
|---------|-----------|---------------|---------|---------|
| Login | POST | ✅ | ✅ | ✅ |
| Perfil | GET | ✅ | ✅ | ❌ |
| Usuarios | CREATE | ✅ | ❌ | ❌ |
| Usuarios | READ | ✅ | ❌ | ❌ |
| Usuarios | UPDATE | ✅ | ❌ | ❌ |
| Usuarios | DELETE | ✅ | ❌ | ❌ |
| Inventarios | CREATE | ✅ | ❌ | ❌ |
| Inventarios | READ | ✅ | ✅ | ❌ |
| Inventarios | UPDATE | ✅ | ❌ | ❌ |
| Inventarios | DELETE | ✅ | ❌ | ❌ |
| Estados | CRUD | ✅ | ❌ | ❌ |
| Marcas | CRUD | ✅ | ❌ | ❌ |
| Tipos | CRUD | ✅ | ❌ | ❌ |

### 5. SERVICIOS IMPLEMENTADOS

#### 5.1 Servicio de Usuarios (Solo Administrador)

**Endpoint:** `/api/users`

**POST /api/users - Crear Usuario**

Permite al administrador crear nuevos usuarios en el sistema.

Ejemplo de petición:
```json
POST /api/users
Authorization: Bearer <token_admin>
Content-Type: application/json

{
  "tipo_identificacion": "CC",
  "numero_identificacion": "1234567890",
  "nombres": "Juan",
  "apellidos": "Pérez",
  "email": "juan.perez@example.com",
  "password": "password123",
  "rol": "docente"
}
```

Respuesta exitosa:
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "data": {
    "id": 3,
    "tipo_identificacion": "CC",
    "numero_identificacion": "1234567890",
    "nombres": "Juan",
    "apellidos": "Pérez",
    "email": "juan.perez@example.com",
    "rol": "docente"
  }
}
```

**Validaciones implementadas:**
- Todos los campos son obligatorios
- El rol debe ser 'administrador' o 'docente'
- El email debe ser único
- La contraseña se encripta automáticamente

**GET /api/users - Listar Usuarios**

Retorna todos los usuarios del sistema (sin contraseñas).

**PUT /api/users/:id - Actualizar Usuario**

Permite modificar los datos de un usuario. Si se incluye contraseña, se encripta nuevamente.

**DELETE /api/users/:id - Eliminar Usuario**

Elimina un usuario del sistema.

#### 5.2 Servicio de Inventarios

**Endpoint:** `/api/inventarios`

**Permisos:**
- GET: Administrador y Docente
- POST, PUT, DELETE: Solo Administrador

**POST /api/inventarios - Crear Inventario (Solo Admin)**

Ejemplo:
```json
POST /api/inventarios
Authorization: Bearer <token_admin>
Content-Type: application/json

{
  "codigo": "EQ-001",
  "nombre": "Laptop HP Pavilion",
  "descripcion": "Laptop para desarrollo",
  "estado_id": 1,
  "marca_id": 1,
  "tipo_equipo_id": 1,
  "fecha_adquisicion": "2024-01-15"
}
```

**GET /api/inventarios - Listar Inventarios (Admin y Docente)**

Esta es la ÚNICA operación que puede realizar un docente. Retorna todos los inventarios con información relacionada (estado, marca, tipo).

Ejemplo de respuesta:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "codigo": "EQ-001",
      "nombre": "Laptop HP Pavilion",
      "descripcion": "Laptop para desarrollo",
      "estado_id": 1,
      "estado_nombre": "Disponible",
      "marca_id": 1,
      "marca_nombre": "HP",
      "tipo_equipo_id": 1,
      "tipo_equipo_nombre": "Laptop",
      "fecha_adquisicion": "2024-01-15T00:00:00.000Z"
    }
  ]
}
```

**PUT /api/inventarios/:id - Actualizar Inventario (Solo Admin)**

**DELETE /api/inventarios/:id - Eliminar Inventario (Solo Admin)**

#### 5.3 Servicio de Estados de Equipos (Solo Administrador)

**Endpoint:** `/api/estados-equipos`

Gestiona los estados posibles de los equipos (Disponible, En uso, En mantenimiento, etc.)

**Operaciones disponibles:**
- POST: Crear nuevo estado
- GET: Listar todos los estados
- GET /:id: Obtener estado específico
- PUT /:id: Actualizar estado
- DELETE /:id: Eliminar estado

Ejemplo de creación:
```json
POST /api/estados-equipos
Authorization: Bearer <token_admin>

{
  "nombre": "En reparación",
  "descripcion": "Equipo en proceso de reparación"
}
```

#### 5.4 Servicio de Marcas (Solo Administrador)

**Endpoint:** `/api/marcas`

Gestiona las marcas de equipos (HP, Dell, Lenovo, etc.)

**CRUD completo disponible solo para administradores**

Ejemplo:
```json
POST /api/marcas
Authorization: Bearer <token_admin>

{
  "nombre": "Samsung",
  "descripcion": "Samsung Electronics"
}
```

#### 5.5 Servicio de Tipos de Equipos (Solo Administrador)

**Endpoint:** `/api/tipos-equipos`

Gestiona los tipos de equipos (Laptop, Desktop, Monitor, etc.)

**CRUD completo disponible solo para administradores**

Ejemplo:
```json
POST /api/tipos-equipos
Authorization: Bearer <token_admin>

{
  "nombre": "Router",
  "descripcion": "Equipo de red"
}
```

### 6. PRUEBAS Y VALIDACIONES

#### 6.1 Prueba de Autenticación

**Caso 1: Login exitoso como administrador**

Comando cURL:
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"admin123\"}"
```

Resultado esperado: Status 200, token JWT válido

Captura de pantalla: [Incluir captura mostrando respuesta exitosa con token]

**Caso 2: Login con credenciales incorrectas**

Comando cURL:
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"wrongpass\"}"
```

Resultado esperado: Status 401, mensaje "Credenciales inválidas"

Captura de pantalla: [Incluir captura mostrando error 401]

#### 6.2 Prueba de Autorización - Rol Administrador

**Caso 3: Administrador crea un usuario**

Comando cURL:
```bash
curl -X POST http://localhost:3000/api/users ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN>" ^
  -d "{\"tipo_identificacion\":\"CC\",\"numero_identificacion\":\"9999999\",\"nombres\":\"Test\",\"apellidos\":\"Usuario\",\"email\":\"test@test.com\",\"password\":\"test123\",\"rol\":\"docente\"}"
```

Resultado esperado: Status 201, usuario creado

Captura de pantalla: [Incluir captura mostrando creación exitosa]

**Caso 4: Administrador lista inventarios**

Comando cURL:
```bash
curl -X GET http://localhost:3000/api/inventarios ^
  -H "Authorization: Bearer <TOKEN_ADMIN>"
```

Resultado esperado: Status 200, lista de inventarios

Captura de pantalla: [Incluir captura mostrando lista de inventarios]

#### 6.3 Prueba de Autorización - Rol Docente

**Caso 5: Docente lista inventarios (permitido)**

Comando cURL:
```bash
curl -X GET http://localhost:3000/api/inventarios ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>"
```

Resultado esperado: Status 200, lista de inventarios

Captura de pantalla: [Incluir captura mostrando acceso exitoso]

**Caso 6: Docente intenta crear marca (denegado)**

Comando cURL:
```bash
curl -X POST http://localhost:3000/api/marcas ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>" ^
  -d "{\"nombre\":\"Test\",\"descripcion\":\"Test\"}"
```

Resultado esperado: Status 403, "Acceso denegado. Se requiere rol de administrador."

Captura de pantalla: [Incluir captura mostrando error 403]

**Caso 7: Docente intenta listar usuarios (denegado)**

Comando cURL:
```bash
curl -X GET http://localhost:3000/api/users ^
  -H "Authorization: Bearer <TOKEN_DOCENTE>"
```

Resultado esperado: Status 403, acceso denegado

Captura de pantalla: [Incluir captura mostrando error 403]

#### 6.4 Prueba sin Autenticación

**Caso 8: Acceso sin token**

Comando cURL:
```bash
curl -X GET http://localhost:3000/api/inventarios
```

Resultado esperado: Status 403, "Token no proporcionado"

Captura de pantalla: [Incluir captura mostrando error por falta de token]

### 7. SEGURIDAD IMPLEMENTADA

#### 7.1 Medidas de Seguridad

1. **Encriptación de contraseñas**
   - Uso de bcrypt con 10 rounds
   - Salt automático generado por bcrypt
   - Almacenamiento solo de hashes, nunca texto plano

2. **Tokens JWT**
   - Firmados con clave secreta (HS256)
   - Expiración configurable (24 horas por defecto)
   - Información del usuario incluida en payload
   - Validación en cada petición

3. **Variables de entorno**
   - Credenciales de base de datos
   - Clave secreta JWT
   - Configuraciones sensibles
   - Archivo .env excluido de Git

4. **Validación de entrada**
   - Campos requeridos validados
   - Tipos de datos verificados
   - Roles validados contra lista permitida

5. **Manejo de errores**
   - Errores genéricos al cliente
   - Información detallada solo en desarrollo
   - No exposición de stack traces

6. **Headers HTTP**
   - CORS configurado
   - Authorization requerido
   - Content-Type validado

#### 7.2 Prevención de Vulnerabilidades

**SQL Injection:**
- Uso de consultas parametrizadas con pg
- Nunca concatenación de strings en queries

**XSS (Cross-Site Scripting):**
- Validación de entrada
- Respuestas en formato JSON

**CSRF (Cross-Site Request Forgery):**
- Tokens JWT en headers (no en cookies)
- Validación en cada petición

**Brute Force:**
- Bcrypt lento por diseño
- Expiración de tokens

### 8. INSTALACIÓN Y CONFIGURACIÓN

#### 8.1 Prerrequisitos

- Node.js v14 o superior
- PostgreSQL v12 o superior
- npm o yarn
- Git

#### 8.2 Pasos de Instalación

1. **Clonar repositorio:**
```bash
git clone <URL_REPOSITORIO>
cd Recursos_humanos_3
```

2. **Instalar dependencias:**
```bash
npm install
```

3. **Configurar variables de entorno:**
```bash
copy .env.example .env
```

Editar .env con credenciales reales:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=Recursos_humanos
DB_USER=postgres
DB_PASSWORD=tu_password

JWT_SECRET=clave_secreta_segura
JWT_EXPIRES_IN=24h

PORT=3000
```

4. **Ejecutar migraciones:**
```bash
npm run migrate
```

5. **Poblar base de datos:**
```bash
node src/database/seeds/seedData.js
```

6. **Iniciar servidor:**
```bash
npm start
```

#### 8.3 Credenciales de Prueba

Después de ejecutar el seed, están disponibles:

**Administrador:**
- Email: admin@recursoshumanos.com
- Password: admin123

**Docente:**
- Email: docente@recursoshumanos.com
- Password: docente123

### 9. ESTRUCTURA DEL PROYECTO

```
Recursos_humanos_3/
├── src/
│   ├── config/
│   │   ├── database.js          # Conexión PostgreSQL
│   │   └── jwt.js               # Configuración JWT
│   ├── controllers/
│   │   ├── authController.js    # Login y perfil
│   │   ├── userController.js    # CRUD usuarios
│   │   ├── inventarioController.js
│   │   ├── estadoEquipoController.js
│   │   ├── marcaController.js
│   │   └── tipoEquipoController.js
│   ├── database/
│   │   ├── migrations/          # Scripts de migración
│   │   └── seeds/              # Datos iniciales
│   ├── middlewares/
│   │   ├── authMiddleware.js   # JWT y roles
│   │   └── errorHandler.js     # Manejo de errores
│   ├── models/
│   │   ├── userModel.js        # Modelo de usuario
│   │   ├── inventarioModel.js
│   │   ├── estadoEquipoModel.js
│   │   ├── marcaModel.js
│   │   └── tipoEquipoModel.js
│   ├── routes/
│   │   ├── authRoutes.js       # Rutas de auth
│   │   ├── userRoutes.js       # Rutas de usuarios
│   │   └── ...                 # Otras rutas
│   └── index.js                # Servidor principal
├── .env                        # Variables de entorno
├── .gitignore
├── package.json
├── README.md
└── [Otros archivos de documentación]
```

---

## CONCLUSIÓN

Se ha desarrollado exitosamente una API REST que cumple con todos los requerimientos establecidos en la evidencia de aprendizaje:

### Logros Alcanzados

✅ **Autenticación implementada:** Sistema de login con email y contraseña que genera tokens JWT válidos por 24 horas.

✅ **Contraseñas encriptadas:** Todas las contraseñas se almacenan encriptadas con bcrypt (10 rounds), garantizando que nunca se almacenen en texto plano.

✅ **Sistema de roles:** Se implementaron dos roles (administrador y docente) con permisos diferenciados y validación en cada endpoint.

✅ **Permisos de administrador:** Los usuarios con rol de administrador tienen acceso completo a:
- Creación, listado, edición y eliminación de usuarios
- Creación, listado, edición y eliminación de inventarios
- Creación, listado, edición y eliminación de estados de equipos
- Creación, listado, edición y eliminación de marcas
- Creación, listado, edición y eliminación de tipos de equipos

✅ **Permisos de docente:** Los usuarios con rol de docente tienen acceso limitado a:
- Listado de inventarios (solo lectura)
- Sin acceso a crear, editar o eliminar ningún recurso

✅ **Validación de tokens:** Todos los endpoints protegidos requieren token JWT en la cabecera Authorization con formato Bearer Token.

✅ **Seguridad:** Se implementaron múltiples capas de seguridad incluyendo validación de entrada, manejo de errores, variables de entorno y prevención de vulnerabilidades comunes.

### Tecnologías Aplicadas

- **Node.js y Express:** Servidor web robusto y escalable
- **PostgreSQL:** Base de datos relacional con integridad referencial
- **JWT:** Autenticación stateless basada en tokens
- **Bcrypt:** Encriptación segura de contraseñas
- **Arquitectura MVC:** Separación clara de responsabilidades

### Aprendizajes

Durante el desarrollo de esta evidencia se aplicaron conceptos fundamentales de seguridad en aplicaciones web:

1. **Autenticación vs Autorización:** Comprendimos la diferencia entre verificar la identidad (autenticación) y verificar los permisos (autorización).

2. **Gestión segura de credenciales:** Implementamos prácticas recomendadas para el almacenamiento de contraseñas y manejo de secretos.

3. **Tokens JWT:** Aprendimos sobre la estructura de JWT, su firma digital y ventajas sobre sesiones tradicionales.

4. **Control de acceso basado en roles (RBAC):** Diseñamos un sistema de permisos granular que permite diferentes niveles de acceso.

5. **Middlewares:** Utilizamos middlewares de Express para implementar lógica transversal de autenticación y autorización.

### Próximos Pasos

Para una implementación en producción, se recomienda:

1. Implementar refresh tokens para renovación automática
2. Agregar rate limiting para prevenir ataques de fuerza bruta
3. Implementar logging centralizado para auditoría
4. Agregar validación de entrada más robusta con bibliotecas como Joi
5. Implementar HTTPS obligatorio
6. Configurar CORS de manera más restrictiva
7. Agregar documentación con Swagger/OpenAPI

---

## ANEXOS

### Anexo A: Respuestas de Ejemplo

#### Login Exitoso
```json
{
  "success": true,
  "message": "Autenticación exitosa",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "admin@recursoshumanos.com",
      "nombres": "Admin",
      "apellidos": "Sistema",
      "rol": "administrador"
    }
  }
}
```

#### Error de Autenticación
```json
{
  "success": false,
  "message": "Credenciales inválidas"
}
```

#### Error de Autorización
```json
{
  "success": false,
  "message": "Acceso denegado. Se requiere rol de administrador."
}
```

### Anexo B: Comandos Útiles

```bash
# Instalar dependencias
npm install

# Ejecutar migraciones
npm run migrate

# Poblar base de datos
node src/database/seeds/seedData.js

# Iniciar servidor
npm start

# Modo desarrollo
npm run dev

# Ver logs de PostgreSQL
# [Comando específico según sistema operativo]
```

### Anexo C: Enlaces del Proyecto

- **Repositorio Git:** [URL_DEL_REPOSITORIO]
- **Video Explicativo:** [URL_DE_YOUTUBE] (si aplica)
- **Documentación adicional:** Incluida en el repositorio

---

**Documento elaborado conforme a las normas APA**  
**Fecha de elaboración:** 25 de Noviembre de 2025

---

## REFERENCIAS

- Express.js Documentation. (2024). Retrieved from https://expressjs.com/
- JSON Web Tokens Introduction. (2024). Retrieved from https://jwt.io/introduction
- Node.js PostgreSQL. (2024). Retrieved from https://node-postgres.com/
- bcrypt for Node.js. (2024). Retrieved from https://www.npmjs.com/package/bcryptjs
- OWASP Top 10. (2024). Retrieved from https://owasp.org/www-project-top-ten/

---

**FIN DEL DOCUMENTO**
