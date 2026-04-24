# 📚 API Biblioteca — AWOS Unidad III

## Framework
**Express.js v4.18.2** — Node.js 18+

## Requisitos
- Node.js >= 18.0.0
- npm >= 8

## Instalación
```bash
npm install
```

## Ejecución
```bash
# Producción
npm start

# Desarrollo (con hot-reload)
npm run dev
```

El servidor inicia en `http://localhost:3000`

## Variables de entorno (.env)
```
PORT=3000
NODE_ENV=development
API_VERSION=v1
```

---

## Endpoints disponibles

### Libros `/api/v1/libros`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/v1/libros | Listar todos |
| GET | /api/v1/libros/:id | Obtener por ID |
| POST | /api/v1/libros | Crear libro |
| PUT | /api/v1/libros/:id | Actualizar libro |
| DELETE | /api/v1/libros/:id | Eliminar libro |

### Autores `/api/v1/autores`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/v1/autores | Listar todos |
| GET | /api/v1/autores/:id | Obtener por ID |
| POST | /api/v1/autores | Crear autor |
| PUT | /api/v1/autores/:id | Actualizar autor |
| DELETE | /api/v1/autores/:id | Eliminar autor |

### Préstamos `/api/v1/prestamos`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/v1/prestamos | Listar todos |
| GET | /api/v1/prestamos/:id | Obtener por ID |
| POST | /api/v1/prestamos | Crear préstamo |
| PUT | /api/v1/prestamos/:id/devolver | Registrar devolución |

---

## Ejemplos request/response

### Crear libro
```http
POST /api/v1/libros
Content-Type: application/json

{
  "titulo": "Don Quijote",
  "isbn": "978-84-376-0494-7",
  "anio_publicacion": 1605,
  "stock": 4,
  "id_autor": "<uuid-autor>"
}
```
**Respuesta 201:**
```json
{
  "success": true,
  "mensaje": "Libro creado exitosamente",
  "datos": {
    "id": "uuid-generado",
    "titulo": "Don Quijote",
    "isbn": "978-84-376-0494-7",
    "anio_publicacion": 1605,
    "stock": 4,
    "disponibles": 4,
    "id_autor": "<uuid-autor>"
  }
}
```

### Error de validación 400
```json
{
  "success": false,
  "error": "Error de validación",
  "detalles": [
    { "campo": "isbn", "mensaje": "El ISBN es obligatorio" }
  ]
}
```

### No encontrado 404
```json
{
  "success": false,
  "error": "Libro no encontrado"
}
```

---

## Estructura del proyecto
```
api-biblioteca/
├── src/
│   ├── app.js                  ← Entrada principal Express
│   ├── config/
│   │   └── db.js               ← Base de datos en memoria
│   ├── controllers/
│   │   ├── libros.controller.js
│   │   ├── autores.controller.js
│   │   └── prestamos.controller.js
│   ├── routes/
│   │   ├── libros.routes.js
│   │   ├── autores.routes.js
│   │   └── prestamos.routes.js
│   └── middleware/
│       └── validacion.middleware.js
├── tests/
│   └── test.js
├── .env
├── package.json
└── README.md
```
