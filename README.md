# API de Recursos Humanos - Autenticación y Autorización con JWT

API REST desarrollada con Node.js, Express y PostgreSQL que implementa autenticación JWT y autorización basada en roles para el sistema de gestión de recursos humanos.

## 📋 Características

- ✅ Autenticación de usuarios con JWT (JSON Web Token)
- ✅ Autorización basada en roles (Administrador y Docente)
- ✅ Contraseñas encriptadas con bcrypt
- ✅ CRUD completo de usuarios, inventarios, estados, marcas y tipos de equipos
- ✅ Validación de permisos por endpoint
- ✅ Manejo centralizado de errores
- ✅ Conexión a PostgreSQL

## 🔐 Roles y Permisos

### Administrador
- ✅ Crear, listar, editar y eliminar usuarios
- ✅ Crear, listar, editar y eliminar inventarios
- ✅ Crear, listar, editar y eliminar estados de equipos
- ✅ Crear, listar, editar y eliminar marcas
- ✅ Crear, listar, editar y eliminar tipos de equipos

### Docente
- ✅ Listar inventarios (solo lectura)
- ❌ No tiene acceso a crear, editar o eliminar ningún recurso

## 🛠️ Tecnologías Utilizadas

- **Node.js** - Entorno de ejecución
- **Express** - Framework web
- **PostgreSQL** - Base de datos
- **JWT** - Autenticación basada en tokens
- **bcryptjs** - Encriptación de contraseñas
- **pg** - Cliente de PostgreSQL

## 📦 Instalación

### Prerrequisitos

- Node.js (v14 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

### Pasos de instalación

1. **Clonar el repositorio**
```bash
git clone <URL_DEL_REPOSITORIO>
cd Recursos_humanos_3
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**

Copiar el archivo `.env.example` a `.env` y configurar las variables:

```bash
copy .env.example .env
```

Editar el archivo `.env` con tus credenciales de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=Recursos_humanos
DB_USER=postgres
DB_PASSWORD=tu_password

JWT_SECRET=tu_clave_secreta_muy_segura
JWT_EXPIRES_IN=24h

PORT=3000
```

4. **Ejecutar migraciones**

Este comando creará las tablas necesarias y agregará los campos requeridos:

```bash
npm run migrate
```

5. **Poblar la base de datos (opcional)**

Esto creará usuarios de prueba y datos iniciales:

```bash
node src/database/seeds/seedData.js
```

6. **Iniciar el servidor**

```bash
npm start
```

Para desarrollo con hot reload:

```bash
npm run dev
```

El servidor estará disponible en: `http://localhost:3000`

## 📚 Endpoints de la API

### 🔓 Autenticación (Público)

#### POST `/api/auth/login`
Autenticar usuario y obtener token JWT

**Body:**
```json
{
  "email": "admin@recursoshumanos.com",
  "password": "admin123"
}
```

**Respuesta exitosa:**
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

#### GET `/api/auth/profile`
Obtener perfil del usuario autenticado

**Headers:**
```
Authorization: Bearer <token>
```

---

### 👥 Usuarios (Solo Administrador)

Todos los endpoints requieren: `Authorization: Bearer <token>` y rol de **administrador**

#### POST `/api/users`
Crear nuevo usuario

**Body:**
```json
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

#### GET `/api/users`
Listar todos los usuarios

#### GET `/api/users/:id`
Obtener usuario por ID

#### PUT `/api/users/:id`
Actualizar usuario

#### DELETE `/api/users/:id`
Eliminar usuario

---

### 📦 Inventarios

Todos los endpoints requieren: `Authorization: Bearer <token>`

#### GET `/api/inventarios`
Listar inventarios (Administrador y Docente)

#### GET `/api/inventarios/:id`
Obtener inventario por ID (Administrador y Docente)

#### POST `/api/inventarios` (Solo Administrador)
Crear nuevo inventario

**Body:**
```json
{
  "codigo": "EQ-001",
  "nombre": "Laptop HP",
  "descripcion": "Laptop para desarrollo",
  "estado_id": 1,
  "marca_id": 1,
  "tipo_equipo_id": 1,
  "fecha_adquisicion": "2024-01-15"
}
```

#### PUT `/api/inventarios/:id` (Solo Administrador)
Actualizar inventario

#### DELETE `/api/inventarios/:id` (Solo Administrador)
Eliminar inventario

---

### 🔧 Estados de Equipos (Solo Administrador)

Todos los endpoints requieren: `Authorization: Bearer <token>` y rol de **administrador**

#### POST `/api/estados-equipos`
Crear estado

#### GET `/api/estados-equipos`
Listar estados

#### GET `/api/estados-equipos/:id`
Obtener estado por ID

#### PUT `/api/estados-equipos/:id`
Actualizar estado

#### DELETE `/api/estados-equipos/:id`
Eliminar estado

---

### 🏷️ Marcas (Solo Administrador)

Todos los endpoints requieren: `Authorization: Bearer <token>` y rol de **administrador**

#### POST `/api/marcas`
Crear marca

**Body:**
```json
{
  "nombre": "HP",
  "descripcion": "Hewlett-Packard"
}
```

#### GET `/api/marcas`
Listar marcas

#### GET `/api/marcas/:id`
Obtener marca por ID

#### PUT `/api/marcas/:id`
Actualizar marca

#### DELETE `/api/marcas/:id`
Eliminar marca

---

### 📋 Tipos de Equipos (Solo Administrador)

Todos los endpoints requieren: `Authorization: Bearer <token>` y rol de **administrador**

#### POST `/api/tipos-equipos`
Crear tipo de equipo

**Body:**
```json
{
  "nombre": "Laptop",
  "descripcion": "Computadora portátil"
}
```

#### GET `/api/tipos-equipos`
Listar tipos de equipos

#### GET `/api/tipos-equipos/:id`
Obtener tipo de equipo por ID

#### PUT `/api/tipos-equipos/:id`
Actualizar tipo de equipo

#### DELETE `/api/tipos-equipos/:id`
Eliminar tipo de equipo

---

## 🧪 Pruebas con cURL

### 1. Login como administrador
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@recursoshumanos.com\",\"password\":\"admin123\"}"
```

### 2. Listar inventarios (con token)
```bash
curl -X GET http://localhost:3000/api/inventarios ^
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

### 3. Crear marca (solo administrador)
```bash
curl -X POST http://localhost:3000/api/marcas ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer TU_TOKEN_AQUI" ^
  -d "{\"nombre\":\"Samsung\",\"descripcion\":\"Samsung Electronics\"}"
```

### 4. Login como docente
```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"docente@recursoshumanos.com\",\"password\":\"docente123\"}"
```

## 📁 Estructura del Proyecto

```
Recursos_humanos_3/
├── src/
│   ├── config/
│   │   ├── database.js          # Configuración de PostgreSQL
│   │   └── jwt.js               # Configuración de JWT
│   ├── controllers/
│   │   ├── authController.js    # Controlador de autenticación
│   │   ├── userController.js    # Controlador de usuarios
│   │   ├── inventarioController.js
│   │   ├── estadoEquipoController.js
│   │   ├── marcaController.js
│   │   └── tipoEquipoController.js
│   ├── database/
│   │   ├── migrations/          # Scripts de migración
│   │   │   ├── 001_create_users_table.js
│   │   │   ├── 002_create_inventarios_tables.js
│   │   │   └── runMigrations.js
│   │   └── seeds/              # Datos iniciales
│   │       └── seedData.js
│   ├── middlewares/
│   │   ├── authMiddleware.js   # Verificación de JWT y roles
│   │   └── errorHandler.js     # Manejo de errores
│   ├── models/
│   │   ├── userModel.js
│   │   ├── inventarioModel.js
│   │   ├── estadoEquipoModel.js
│   │   ├── marcaModel.js
│   │   └── tipoEquipoModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── inventarioRoutes.js
│   │   ├── estadoEquipoRoutes.js
│   │   ├── marcaRoutes.js
│   │   └── tipoEquipoRoutes.js
│   └── index.js                # Archivo principal
├── .env                        # Variables de entorno
├── .env.example               # Ejemplo de variables
├── .gitignore
├── package.json
└── README.md
```

## 🔒 Seguridad

- Las contraseñas se encriptan con bcrypt (10 rounds)
- Los tokens JWT expiran en 24 horas (configurable)
- Validación de roles en cada endpoint protegido
- Headers de autorización obligatorios para rutas protegidas
- Manejo seguro de errores sin exponer información sensible

## 👨‍💻 Credenciales de Prueba

Después de ejecutar el seed:

**Administrador:**
- Email: `admin@recursoshumanos.com`
- Password: `admin123`

**Docente:**
- Email: `docente@recursoshumanos.com`
- Password: `docente123`

## 📝 Notas Importantes

1. **Cambiar JWT_SECRET en producción**: El secreto JWT debe ser único y seguro
2. **HTTPS en producción**: Usar siempre HTTPS para proteger los tokens
3. **Base de datos existente**: El proyecto está diseñado para trabajar con la base de datos `Recursos_humanos` existente
4. **Migraciones no destructivas**: Las migraciones solo agregan columnas si no existen

## 🐛 Solución de Problemas

### Error de conexión a la base de datos
- Verificar que PostgreSQL esté ejecutándose
- Verificar credenciales en el archivo `.env`
- Verificar que la base de datos `Recursos_humanos` exista

### Error "Token inválido"
- Verificar que el token esté en el formato: `Bearer <token>`
- Verificar que el token no haya expirado
- Verificar que JWT_SECRET sea el mismo usado para generar el token

### Error "Acceso denegado"
- Verificar que el usuario tenga el rol adecuado
- Verificar que el token sea válido y esté en el header

## 📄 Licencia

ISC

## 👥 Autor

Desarrollado para el curso de Desarrollo de Software Seguro - PREICA

---

**¡Importante!** Recuerda cambiar las credenciales y secretos antes de desplegar en producción.
