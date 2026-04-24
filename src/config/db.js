// Base de datos en memoria (simula persistencia para el proyecto)
const { v4: uuidv4 } = require('uuid');

const db = {
  libros: [
    {
      id: uuidv4(),
      titulo: 'Cien años de soledad',
      isbn: '978-0-06-088328-7',
      anio_publicacion: 1967,
      stock: 3,
      disponibles: 3,
      id_autor: null // se asignará dinámicamente
    },
    {
      id: uuidv4(),
      titulo: 'El principito',
      isbn: '978-0-15-601219-5',
      anio_publicacion: 1943,
      stock: 5,
      disponibles: 5,
      id_autor: null
    }
  ],
  autores: [
    {
      id: uuidv4(),
      nombre: 'Gabriel García Márquez',
      correo: 'ggmarquez@ejemplo.com',
      nacionalidad: 'Colombiana',
      fecha_nacimiento: '1927-03-06'
    },
    {
      id: uuidv4(),
      nombre: 'Antoine de Saint-Exupéry',
      correo: 'saint@ejemplo.com',
      nacionalidad: 'Francesa',
      fecha_nacimiento: '1900-06-29'
    }
  ],
  prestamos: []
};

// Relacionar libros con autores iniciales
db.libros[0].id_autor = db.autores[0].id;
db.libros[1].id_autor = db.autores[1].id;

module.exports = db;
