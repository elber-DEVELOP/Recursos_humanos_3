# Colección de Postman - API Recursos Humanos

## Importar en Postman

Copia este contenido y guárdalo como `recursos-humanos-api.postman_collection.json`

```json
{
  "info": {
    "name": "API Recursos Humanos - JWT",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login Administrador",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "if (pm.response.code === 200) {",
                  "    var jsonData = pm.response.json();",
                  "    pm.collectionVariables.set('token', jsonData.data.token);",
                  "}"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"admin@recursoshumanos.com\",\n  \"password\": \"admin123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/auth/login"
          }
        },
        {
          "name": "Login Docente",
          "event": [
            {
              "listen": "test",
              "script": {
                "exec": [
                  "if (pm.response.code === 200) {",
                  "    var jsonData = pm.response.json();",
                  "    pm.collectionVariables.set('token', jsonData.data.token);",
                  "}"
                ]
              }
            }
          ],
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"docente@recursoshumanos.com\",\n  \"password\": \"docente123\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/auth/login"
          }
        },
        {
          "name": "Get Profile",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/auth/profile"
          }
        }
      ]
    },
    {
      "name": "Usuarios",
      "item": [
        {
          "name": "Crear Usuario",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"tipo_identificacion\": \"CC\",\n  \"numero_identificacion\": \"1111111111\",\n  \"nombres\": \"María\",\n  \"apellidos\": \"García\",\n  \"email\": \"maria.garcia@example.com\",\n  \"password\": \"password123\",\n  \"rol\": \"docente\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/users"
          }
        },
        {
          "name": "Listar Usuarios",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/users"
          }
        },
        {
          "name": "Obtener Usuario por ID",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/users/1"
          }
        },
        {
          "name": "Actualizar Usuario",
          "request": {
            "method": "PUT",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"tipo_identificacion\": \"CC\",\n  \"numero_identificacion\": \"1111111111\",\n  \"nombres\": \"María Actualizada\",\n  \"apellidos\": \"García\",\n  \"email\": \"maria.garcia@example.com\",\n  \"rol\": \"docente\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/users/1"
          }
        },
        {
          "name": "Eliminar Usuario",
          "request": {
            "method": "DELETE",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/users/1"
          }
        }
      ]
    },
    {
      "name": "Inventarios",
      "item": [
        {
          "name": "Crear Inventario",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"codigo\": \"EQ-100\",\n  \"nombre\": \"Laptop Dell XPS\",\n  \"descripcion\": \"Laptop para desarrollo\",\n  \"estado_id\": 1,\n  \"marca_id\": 2,\n  \"tipo_equipo_id\": 1,\n  \"fecha_adquisicion\": \"2024-11-25\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/inventarios"
          }
        },
        {
          "name": "Listar Inventarios",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/inventarios"
          }
        }
      ]
    },
    {
      "name": "Estados de Equipos",
      "item": [
        {
          "name": "Crear Estado",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"nombre\": \"En reparación\",\n  \"descripcion\": \"Equipo en proceso de reparación\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/estados-equipos"
          }
        },
        {
          "name": "Listar Estados",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/estados-equipos"
          }
        }
      ]
    },
    {
      "name": "Marcas",
      "item": [
        {
          "name": "Crear Marca",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"nombre\": \"Samsung\",\n  \"descripcion\": \"Samsung Electronics\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/marcas"
          }
        },
        {
          "name": "Listar Marcas",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/marcas"
          }
        }
      ]
    },
    {
      "name": "Tipos de Equipos",
      "item": [
        {
          "name": "Crear Tipo",
          "request": {
            "method": "POST",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"nombre\": \"Router\",\n  \"descripcion\": \"Equipo de red\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": "{{base_url}}/tipos-equipos"
          }
        },
        {
          "name": "Listar Tipos",
          "request": {
            "method": "GET",
            "header": [
              {
                "key": "Authorization",
                "value": "Bearer {{token}}"
              }
            ],
            "url": "{{base_url}}/tipos-equipos"
          }
        }
      ]
    }
  ]
}
```

## Uso

1. Importar la colección en Postman
2. Ejecutar "Login Administrador" o "Login Docente"
3. El token se guardará automáticamente en las variables de colección
4. Todos los demás requests usarán el token automáticamente
