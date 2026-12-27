# Sistema de Recursos Humanos e Inventario

Aplicación web para administrar usuarios, roles y equipos institucionales. Incluye una interfaz web, una API REST con autenticación JWT y una base de datos PostgreSQL. Puede ejecutarse en local o desplegarse en Vercel.

## Contenido

- [Funciones y roles](#funciones-y-roles)
- [Tecnologías](#tecnologías)
- [Credenciales de prueba](#credenciales-de-prueba)
- [Cómo funciona la aplicación](#cómo-funciona-la-aplicación)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Base de datos y datos iniciales](#base-de-datos-y-datos-iniciales)
- [Despliegue en Vercel](#despliegue-en-vercel)
- [API REST](#api-rest)
- [Seguridad y solución de problemas](#seguridad-y-solución-de-problemas)

## Funciones y roles

### Administrador

- Crear, consultar, modificar y eliminar usuarios.
- Crear, consultar, modificar y eliminar equipos del inventario.
- Administrar estados, marcas y tipos de equipos.
- Cambiar su propia contraseña.

### Docente

- Consultar equipos e inventario.
- Cambiar su propia contraseña.
- No puede administrar usuarios, catálogos ni modificar el inventario.

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| Node.js 20 o superior | Entorno de ejecución del servidor |
| Express 4 | Servidor web, API REST y publicación de los archivos de la interfaz |
| PostgreSQL 12 o superior | Persistencia de usuarios, inventarios y catálogos |
| `pg` | Conexión desde Node.js a PostgreSQL |
| HTML5 | Estructura de la interfaz web |
| CSS3 | Estilos y adaptación de la interfaz a distintos tamaños de pantalla |
| JavaScript del navegador | Inicio de sesión, navegación y operaciones de la interfaz |
| JSON Web Token (`jsonwebtoken`) | Creación y validación de sesiones autenticadas |
| `bcryptjs` | Hash y verificación de contraseñas |
| `dotenv` | Lectura de variables de entorno desde `.env` en desarrollo local |
| `cors` | Configuración de solicitudes de origen cruzado |
| `nodemon` | Reinicio automático del servidor durante el desarrollo |
| Vercel | Despliegue del servidor Express y la interfaz web |

La interfaz está implementada con HTML, CSS y JavaScript nativo; no requiere React, Angular ni otro framework de frontend.

## Credenciales de prueba

Después de ejecutar las migraciones y el seed, las cuentas de prueba son:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@recursoshumanos.com` | `ADMIN` |
| Docente | `docente@recursoshumanos.com` | `DOCENTE` |

Estas son credenciales de demostración. **No las uses en producción.** Antes de ejecutar el seed en un entorno real, configura contraseñas fuertes y distintas mediante `SEED_ADMIN_PASSWORD` y `SEED_DOCENTE_PASSWORD`. Cada ejecución del seed vuelve a asignar a esas cuentas las contraseñas definidas en esas variables.

## Cómo funciona la aplicación

1. El navegador carga la interfaz estática desde `public/`.
2. Al enviar el formulario de ingreso, la interfaz envía el correo y la contraseña a `POST /api/auth/login`.
3. La API busca el correo en `funcionarios` y verifica la contraseña con bcrypt.
4. Si las credenciales son correctas, la API firma un JWT. La interfaz mantiene el token en `sessionStorage` y lo envía en las siguientes solicitudes como `Authorization: Bearer <token>`.
5. El middleware valida el JWT y el rol antes de permitir el acceso a cada ruta.
6. Los modelos ejecutan consultas parametrizadas contra PostgreSQL. Los controladores procesan la solicitud y devuelven respuestas JSON.

En resumen, la organización principal es:

```text
Navegador (public/)
        │ HTTP / JSON
        ▼
Express (src/index.js)
        │
        ├── Rutas → middleware JWT/roles → controladores
        │                                      │
        │                                      ▼
        └────────────────────────────────── modelos → PostgreSQL
```

## Estructura del proyecto

```text
Recursos_humanos_3/
├── public/
│   ├── index.html                   # Pantalla de ingreso y estructura de la aplicación
│   ├── styles.css                   # Estilos de la interfaz
│   └── app.js                       # Sesión, navegación y llamadas a la API
├── src/
│   ├── config/
│   │   ├── database.js              # Pool y configuración de PostgreSQL
│   │   └── jwt.js                   # Secreto y duración del JWT
│   ├── controllers/                 # Reglas de cada operación HTTP
│   ├── database/
│   │   ├── migrations/              # Creación y actualización del esquema
│   │   │   ├── 000_create_base_tables.js
│   │   │   ├── 001_create_users_table.js
│   │   │   ├── 002_create_inventarios_tables.js
│   │   │   └── runMigrations.js
│   │   └── seeds/
│   │       └── seedData.js          # Usuarios y datos de demostración
│   ├── middlewares/
│   │   ├── authMiddleware.js        # Validación del JWT y permisos por rol
│   │   └── errorHandler.js          # Respuestas centralizadas para errores
│   ├── models/                      # Consultas a PostgreSQL
│   ├── routes/                      # Endpoints de la API REST
│   └── index.js                     # Configuración e inicio de Express
├── .env.example                     # Plantilla de configuración local
├── .gitignore                       # Excluye .env, dependencias y archivos locales
├── install.bat                      # Ayudante de instalación para Windows
├── package.json                     # Dependencias y comandos npm
├── vercel.json                      # Configuración de despliegue en Vercel
└── README.md
```

## Instalación y ejecución local

### Requisitos previos

- Node.js 20 o superior y npm.
- PostgreSQL 12 o superior, o una base PostgreSQL alojada accesible desde el equipo.
- Acceso a la base de datos y permiso para crear tablas e índices.

### 1. Obtener el código e instalar dependencias

```bash
git clone https://github.com/elber-DEVELOP/Recursos_humanos_3.git
cd Recursos_humanos_3
npm install
```

En Windows PowerShell, si la política de ejecución bloquea `npm.ps1`, usa `npm.cmd` en lugar de `npm` (por ejemplo, `npm.cmd install`).

### 2. Crear y configurar `.env`

Copia la plantilla:

```powershell
Copy-Item .env.example .env
```

En macOS/Linux puedes usar `cp .env.example .env`. Abre `.env` y configura la conexión a la base:

```dotenv
# Puedes usar DATABASE_URL o una variable suministrada por el proveedor.
DATABASE_URL=
POSTGRES_URL=
DATABASE_URL_POOLED=
PRISMA_DATABASE_URL=

# Alternativa para PostgreSQL local si no configuras una URL.
DB_HOST=localhost
DB_PORT=5432
DB_NAME=Recursos_humanos
DB_USER=postgres
DB_PASSWORD=CAMBIA_ESTA_CLAVE
DB_SSL=false
DB_POOL_MAX=1

# Obligatorio: crea un valor aleatorio privado, distinto por entorno.
JWT_SECRET=REEMPLAZA_POR_UN_SECRETO_ALEATORIO_DE_32_CARACTERES_O_MAS
JWT_EXPIRES_IN=24h

# Solo para pruebas locales. En producción, reemplaza ambos valores.
SEED_ADMIN_PASSWORD=ADMIN
SEED_DOCENTE_PASSWORD=DOCENTE

PORT=3000
```

La aplicación busca la URL de PostgreSQL en este orden: `DATABASE_URL`, `POSTGRES_URL`, `DATABASE_URL_POOLED` y `PRISMA_DATABASE_URL`. Si ninguna tiene un valor, utiliza las variables `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`.

Genera un secreto JWT aleatorio; no uses el texto de ejemplo:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copia el resultado en `JWT_SECRET`. No publiques ni compartas el archivo `.env`: está excluido de Git.

### 3. Crear las tablas

Con la conexión configurada, ejecuta las migraciones:

```bash
npm run migrate
```

Las migraciones son idempotentes y crean las tablas base que requiere la aplicación (`tipo_documento`, `estado_civil`, `funcionarios`), los campos de autenticación y las tablas de inventario y catálogos.

### 4. Crear las cuentas de prueba y datos de ejemplo

```bash
node src/database/seeds/seedData.js
```

El seed crea o actualiza las dos cuentas de prueba, además de estados, marcas, tipos de equipo y algunos inventarios. Las contraseñas se toman de `SEED_ADMIN_PASSWORD` y `SEED_DOCENTE_PASSWORD`.

### 5. Iniciar la aplicación

```bash
npm start
```

Abre **http://localhost:3000/** en el navegador e inicia sesión con una de las [credenciales de prueba](#credenciales-de-prueba).

Para desarrollo con reinicio automático:

```bash
npm run dev
```

En Windows PowerShell puedes usar `npm.cmd run migrate`, `npm.cmd start` y `npm.cmd run dev`.

## Base de datos y datos iniciales

Las migraciones se ejecutan en este orden:

1. `000_create_base_tables.js`: crea las tablas de Recursos Humanos y los registros de referencia mínimos.
2. `001_create_users_table.js`: asegura las columnas `password` y `rol` e índices de búsqueda para el ingreso.
3. `002_create_inventarios_tables.js`: crea inventarios, estados, marcas y tipos de equipo.

El seed no es una migración: se ejecuta por separado cuando se quieren crear o restablecer las cuentas y cargar datos de demostración. Ejecutarlo de nuevo vuelve a establecer las contraseñas configuradas en `SEED_ADMIN_PASSWORD` y `SEED_DOCENTE_PASSWORD`.

## Despliegue en Vercel

Vercel puede desplegar el repositorio automáticamente, pero el despliegue del código **no** crea las tablas ni ejecuta el seed por sí solo.

1. Importa `elber-DEVELOP/Recursos_humanos_3` en Vercel.
2. Conecta una base PostgreSQL compatible y habilita sus variables de conexión para el proyecto. El servidor admite `DATABASE_URL`, `POSTGRES_URL`, `DATABASE_URL_POOLED` y `PRISMA_DATABASE_URL`.
3. Configura en Vercel `JWT_SECRET` con un valor aleatorio privado de 32 caracteres o más. Opcionalmente configura `JWT_EXPIRES_IN` (por defecto `24h`) y `DB_POOL_MAX` (recomendado: `1` en funciones serverless).
4. Ejecuta `npm run migrate` y luego `node src/database/seeds/seedData.js` contra **la misma base PostgreSQL que usa el despliegue**. Para hacerlo desde el equipo local, configura en el `.env` local la URL de esa base y las variables `SEED_ADMIN_PASSWORD` y `SEED_DOCENTE_PASSWORD`.
5. Despliega o espera a que Vercel publique el commit más reciente.

Las variables del `.env` local no se copian automáticamente a Vercel. Configura las variables de producción en el panel de Vercel. Nunca subas una URL de base de datos, contraseña ni `JWT_SECRET` al repositorio.

## API REST

Todas las respuestas usan JSON. Las rutas protegidas requieren el encabezado:

```http
Authorization: Bearer <token>
```

| Método | Ruta | Acceso | Función |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Público | Inicia sesión y devuelve el JWT |
| `GET` | `/api/auth/profile` | Usuario autenticado | Consulta el perfil actual |
| `PUT` | `/api/auth/password` | Usuario autenticado | Cambia la contraseña propia |
| `GET`, `POST` | `/api/users` | Administrador | Lista o crea usuarios |
| `GET`, `PUT`, `DELETE` | `/api/users/:id` | Administrador | Consulta, modifica o elimina un usuario |
| `GET` | `/api/inventarios` | Administrador y docente | Lista inventario |
| `GET` | `/api/inventarios/:id` | Administrador y docente | Consulta un equipo |
| `POST`, `PUT`, `DELETE` | `/api/inventarios` y `/api/inventarios/:id` | Administrador | Crea, modifica o elimina equipos |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/estados-equipos` y `/api/estados-equipos/:id` | Administrador | Administra estados |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/marcas` y `/api/marcas/:id` | Administrador | Administra marcas |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/tipos-equipos` y `/api/tipos-equipos/:id` | Administrador | Administra tipos de equipo |

Ejemplo de ingreso:

```json
{
  "email": "admin@recursoshumanos.com",
  "password": "ADMIN"
}
```

Ejemplo de creación de usuario administrador:

```json
{
  "tipo_documento_id": 1,
  "numero_documento": "1234567890",
  "nombres": "Ana",
  "apellidos": "Ejemplo",
  "estado_civil_id": 1,
  "sexo": "F",
  "direccion": "Dirección de ejemplo",
  "telefono": "3000000000",
  "email": "ana@example.com",
  "fecha_nacimiento": "1995-01-15",
  "password": "CAMBIAR_POR_UNA_CLAVE_SEGURA",
  "rol": "docente"
}
```

Los valores de `tipo_documento_id` y `estado_civil_id` deben corresponder a registros existentes en sus tablas.

## Seguridad y solución de problemas

- Las contraseñas se almacenan como hashes bcrypt, no como texto plano.
- El acceso a las rutas protegidas depende de un JWT firmado con `JWT_SECRET`.
- Los tokens duran 24 horas por defecto; se puede cambiar con `JWT_EXPIRES_IN`.
- Usa HTTPS y secretos distintos en cada entorno. No uses `ADMIN` ni `DOCENTE` en producción.
- Si Vercel muestra la interfaz pero el ingreso falla, revisa que `JWT_SECRET` y la URL de PostgreSQL estén configurados en Vercel, que el seed se haya ejecutado contra esa base y que el proyecto se haya redeplegado.
- Si el servidor local no recoge cambios de `.env`, detenlo y vuelve a iniciarlo con `npm start`.
- Si aparece `ECONNREFUSED`, confirma que PostgreSQL esté accesible y que la URL o los datos de conexión sean correctos.
- Si aparece `relation "funcionarios" does not exist`, ejecuta `npm run migrate` contra la base correcta.
- Si las credenciales no coinciden, verifica `SEED_ADMIN_PASSWORD` y `SEED_DOCENTE_PASSWORD` y vuelve a ejecutar el seed contra esa misma base.
- Si aparece `Token inválido`, confirma que `JWT_SECRET` sea el mismo durante el inicio de sesión y las solicitudes protegidas.

## Licencia y autoría

Licencia: ISC.

Proyecto desarrollado para el curso de Desarrollo de Software Seguro - PREICA.
