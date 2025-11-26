# Script de Explicación para Video

## 📹 Guion para Video Explicativo

### Introducción (1-2 minutos)

**[Presentación]**
- Nombre(s) del/los integrante(s) del grupo
- Título: "EA3: Autenticación y Autorización con Node.js y JWT"
- Curso: Desarrollo de Software Seguro

**[Contexto]**
"En esta evidencia de aprendizaje hemos desarrollado una API REST con Node.js que implementa autenticación mediante JWT (JSON Web Tokens) y autorización basada en roles para el sistema de gestión de recursos humanos."

---

### Parte 1: Arquitectura y Tecnologías (2-3 minutos)

**[Mostrar estructura del proyecto]**

"La aplicación está construida con las siguientes tecnologías:"

1. **Backend:**
   - Node.js con Express para el servidor web
   - PostgreSQL como base de datos
   - JWT para autenticación basada en tokens
   - Bcrypt para encriptación de contraseñas

2. **Arquitectura:**
   ```
   - Controllers: Lógica de negocio
   - Models: Interacción con la base de datos
   - Routes: Definición de endpoints
   - Middlewares: Autenticación y autorización
   - Config: Configuración de BD y JWT
   ```

**[Mostrar diagrama o código]**

"Implementamos el patrón MVC separando claramente las responsabilidades."

---

### Parte 2: Modelo de Datos (2-3 minutos)

**[Mostrar migrations]**

"Realizamos modificaciones a la base de datos existente agregando:"

1. **Campo `password`:** Almacena contraseñas encriptadas con bcrypt
2. **Campo `rol`:** Define si el usuario es 'administrador' o 'docente'
3. **Campo `email`:** Para identificación única del usuario

**[Mostrar código de UserModel]**

"Las contraseñas se encriptan con 10 rounds de bcrypt antes de guardarse:"
```javascript
const hashedPassword = await bcrypt.hash(password, 10);
```

---

### Parte 3: Autenticación (3-4 minutos)

**[Demostrar endpoint de login]**

"Implementamos el servicio de autenticación en `/api/auth/login`:"

1. **Proceso:**
   - Usuario envía email y contraseña
   - El sistema busca el usuario en la BD
   - Verifica la contraseña con bcrypt.compare()
   - Si es correcto, genera un JWT con los datos del usuario
   - Retorna el token al cliente

**[Mostrar en Postman o cURL]**

```bash
POST /api/auth/login
{
  "email": "admin@recursoshumanos.com",
  "password": "admin123"
}
```

**[Mostrar respuesta con token]**

"El token JWT contiene la información del usuario encriptada y tiene una duración de 24 horas."

---

### Parte 4: Autorización y Middlewares (3-4 minutos)

**[Mostrar authMiddleware.js]**

"Implementamos middlewares para proteger los endpoints:"

1. **verifyToken:** Valida que el token JWT sea válido
2. **isAdmin:** Verifica que el usuario tenga rol de administrador
3. **isDocente:** Verifica que el usuario tenga rol de docente

**[Mostrar código del middleware]**

```javascript
const token = req.headers['authorization'];
const decoded = jwt.verify(bearerToken, jwtConfig.secret);
req.user = decoded; // Información del usuario disponible en toda la petición
```

"Estos middlewares se aplican a las rutas para controlar el acceso."

---

### Parte 5: Permisos por Rol (4-5 minutos)

**[Mostrar matriz de permisos]**

**Rol Administrador puede:**
- ✅ Crear, listar, editar y eliminar usuarios
- ✅ Crear, listar, editar y eliminar inventarios
- ✅ Crear, listar, editar y eliminar estados de equipos
- ✅ Crear, listar, editar y eliminar marcas
- ✅ Crear, listar, editar y eliminar tipos de equipos

**Rol Docente puede:**
- ✅ Listar inventarios (solo lectura)
- ❌ NO puede crear, editar o eliminar ningún recurso

**[Demostrar con Postman]**

1. Login como administrador
2. Crear una marca (exitoso)
3. Login como docente
4. Intentar crear una marca (rechazado con 403)
5. Listar inventarios como docente (exitoso)

---

### Parte 6: Implementación de Endpoints (3-4 minutos)

**[Mostrar código de rutas]**

"Cada recurso tiene su conjunto de rutas protegidas:"

**Ejemplo: Inventarios**
```javascript
router.use(verifyToken); // Todas requieren token

// Lectura: admin y docente
router.get('/', InventarioController.getAll);

// Escritura: solo admin
router.post('/', isAdmin, InventarioController.create);
```

**[Demostrar endpoints principales]**

1. **POST /api/users** - Crear usuario (admin)
2. **GET /api/inventarios** - Listar inventarios (admin y docente)
3. **POST /api/inventarios** - Crear inventario (solo admin)
4. **POST /api/marcas** - Crear marca (solo admin)
5. **POST /api/tipos-equipos** - Crear tipo de equipo (solo admin)

---

### Parte 7: Seguridad (2-3 minutos)

**[Hablar sobre medidas de seguridad]**

"Implementamos varias capas de seguridad:"

1. **Encriptación de contraseñas:** Bcrypt con 10 rounds
2. **Tokens JWT:** Firmados con clave secreta
3. **Expiración de tokens:** 24 horas (configurable)
4. **Validación de roles:** En cada endpoint protegido
5. **Headers Authorization:** Formato Bearer Token
6. **Manejo de errores:** Sin exponer información sensible

**[Mostrar archivo .env]**
"Las credenciales sensibles están en variables de entorno, nunca en el código."

---

### Parte 8: Demostración Completa (5-7 minutos)

**[Demostración en vivo]**

1. **Iniciar servidor:**
   ```bash
   npm start
   ```

2. **Caso 1: Administrador**
   - Login como admin
   - Crear un nuevo usuario
   - Crear una marca
   - Crear un inventario
   - Listar inventarios

3. **Caso 2: Docente**
   - Login como docente
   - Listar inventarios (✅ permitido)
   - Intentar crear marca (❌ denegado)
   - Intentar crear usuario (❌ denegado)
   - Intentar listar usuarios (❌ denegado)

4. **Caso 3: Sin autenticación**
   - Intentar listar inventarios sin token (❌ denegado)

---

### Conclusiones (1-2 minutos)

**[Resumen]**

"En esta evidencia cumplimos con todos los requerimientos:"

✅ Agregamos campos de contraseña (encriptada) y rol al módulo de usuarios
✅ Las contraseñas se guardan encriptadas en la base de datos
✅ Los roles permitidos son 'administrador' y 'docente'
✅ Ajustamos el servicio de creación de usuarios
✅ Implementamos servicio de autenticación con email y contraseña
✅ Todos los servicios reciben el token en la cabecera
✅ Administradores tienen acceso completo a todos los recursos
✅ Docentes solo pueden visualizar inventarios

**[Cierre]**

"La aplicación está lista para despliegue y cumple con los estándares de seguridad requeridos. Todo el código está documentado en el README y subido al repositorio de GitHub/Bitbucket."

---

## 📋 Puntos Clave a Mencionar

### Técnicos:
- JWT (JSON Web Tokens)
- Bcrypt para hashing de contraseñas
- Middlewares de Express
- PostgreSQL con pg
- Arquitectura MVC
- Autorización basada en roles (RBAC)

### Funcionales:
- 2 roles: administrador y docente
- Permisos granulares por endpoint
- CRUD completo de todos los módulos
- Validaciones de entrada
- Manejo de errores centralizado

### Seguridad:
- Contraseñas encriptadas
- Tokens firmados y con expiración
- Variables de entorno para secretos
- Validación de roles en cada petición
- Headers de autorización obligatorios

---

## 🎯 Tips para el Video

1. **Preparación:**
   - Tener la aplicación corriendo antes de grabar
   - Tener Postman configurado con las peticiones
   - Preparar ejemplos de respuestas exitosas y fallidas

2. **Durante la grabación:**
   - Hablar claro y pausado
   - Mostrar el código relevante
   - Demostrar casos de éxito y error
   - Explicar el "por qué" de cada decisión técnica

3. **Herramientas recomendadas:**
   - OBS Studio para grabar pantalla
   - Postman para probar endpoints
   - VS Code para mostrar código
   - Zoom o similar para grabar cámara

4. **Duración:**
   - Mínimo 10 minutos
   - Máximo 15-20 minutos
   - Ir al grano, evitar rodeos

---

## 📝 Checklist Pre-Grabación

- [ ] Servidor funcionando correctamente
- [ ] Base de datos poblada con datos de prueba
- [ ] Postman configurado con todas las peticiones
- [ ] Código limpio y comentado
- [ ] README.md completo
- [ ] Repositorio Git actualizado
- [ ] Pruebas funcionando
- [ ] Variables de entorno configuradas
- [ ] Audio y video de calidad

---

¡Buena suerte con la grabación! 🎬
