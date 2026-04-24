# Casos de Prueba — API Biblioteca AWOS

| # | Descripción | Método | Endpoint | Entrada | Esperado | HTTP |
|---|-------------|--------|----------|---------|----------|------|
| 01 | Listar autores | GET | /api/v1/autores | — | Array de autores | 200 |
| 02 | Crear autor válido | POST | /api/v1/autores | JSON completo | Autor creado con id | 201 |
| 03 | Crear autor correo duplicado | POST | /api/v1/autores | correo existente | Error: correo ya existe | 409 |
| 04 | Crear autor sin correo | POST | /api/v1/autores | sin campo correo | Error de validación | 400 |
| 05 | Obtener autor por ID | GET | /api/v1/autores/:id | id válido | Autor + libros[] | 200 |
| 06 | Crear libro válido | POST | /api/v1/libros | JSON completo | Libro creado | 201 |
| 07 | Listar libros | GET | /api/v1/libros | — | Array de libros | 200 |
| 08 | Filtrar libros por título | GET | /api/v1/libros?titulo=ficc | query string | Libros filtrados | 200 |
| 09 | Obtener libro por ID | GET | /api/v1/libros/:id | id válido | Libro + autor | 200 |
| 10 | Obtener libro inexistente | GET | /api/v1/libros/fake-id | id inválido | Error: no encontrado | 404 |
| 11 | Crear libro ISBN duplicado | POST | /api/v1/libros | isbn existente | Error: ISBN en uso | 409 |
| 12 | Actualizar libro | PUT | /api/v1/libros/:id | campos parciales | Libro actualizado | 200 |
| 13 | Crear préstamo válido | POST | /api/v1/prestamos | JSON completo | Préstamo creado | 201 |
| 14 | Crear préstamo fecha pasada | POST | /api/v1/prestamos | fecha_devolucion pasada | Error: fecha inválida | 400 |
| 15 | Listar préstamos activos | GET | /api/v1/prestamos?estado=activo | query string | Solo activos | 200 |
| 16 | Registrar devolución | PUT | /api/v1/prestamos/:id/devolver | id válido | Estado=devuelto | 200 |
| 17 | Devolver ya devuelto | PUT | /api/v1/prestamos/:id/devolver | id ya devuelto | Error: ya devuelto | 409 |
| 18 | Eliminar libro con préstamo activo | DELETE | /api/v1/libros/:id | id con préstamo | Error: préstamos activos | 409 |
| 19 | Ruta inexistente | GET | /api/v1/noexiste | — | Error: ruta no encontrada | 404 |
| 20 | Crear libro body vacío | POST | /api/v1/libros | {} | Array de errores de validación | 400 |
