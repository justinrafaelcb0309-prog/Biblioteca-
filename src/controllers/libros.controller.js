const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');

// GET /api/v1/libros
const getLibros = (req, res) => {
  const { titulo, id_autor } = req.query;
  let resultado = [...db.libros];

  if (titulo) {
    resultado = resultado.filter(l =>
      l.titulo.toLowerCase().includes(titulo.toLowerCase())
    );
  }
  if (id_autor) {
    resultado = resultado.filter(l => l.id_autor === id_autor);
  }

  res.status(200).json({
    success: true,
    total: resultado.length,
    datos: resultado
  });
};

// GET /api/v1/libros/:id
const getLibroPorId = (req, res) => {
  const libro = db.libros.find(l => l.id === req.params.id);
  if (!libro) {
    return res.status(404).json({
      success: false,
      error: 'Libro no encontrado'
    });
  }
  const autor = db.autores.find(a => a.id === libro.id_autor);
  res.status(200).json({
    success: true,
    datos: { ...libro, autor: autor || null }
  });
};

// POST /api/v1/libros
const crearLibro = (req, res) => {
  const { titulo, isbn, anio_publicacion, stock, id_autor } = req.body;

  // Verificar ISBN único
  if (db.libros.find(l => l.isbn === isbn)) {
    return res.status(409).json({
      success: false,
      error: 'Ya existe un libro con ese ISBN'
    });
  }

  // Verificar que el autor exista
  if (id_autor && !db.autores.find(a => a.id === id_autor)) {
    return res.status(404).json({
      success: false,
      error: 'El autor especificado no existe'
    });
  }

  const nuevoLibro = {
    id: uuidv4(),
    titulo,
    isbn,
    anio_publicacion: Number(anio_publicacion),
    stock: Number(stock),
    disponibles: Number(stock),
    id_autor: id_autor || null
  };

  db.libros.push(nuevoLibro);
  res.status(201).json({
    success: true,
    mensaje: 'Libro creado exitosamente',
    datos: nuevoLibro
  });
};

// PUT /api/v1/libros/:id
const actualizarLibro = (req, res) => {
  const idx = db.libros.findIndex(l => l.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: 'Libro no encontrado' });
  }

  const { titulo, isbn, anio_publicacion, stock, id_autor } = req.body;

  // Verificar ISBN único si se cambia
  if (isbn && isbn !== db.libros[idx].isbn) {
    if (db.libros.find(l => l.isbn === isbn)) {
      return res.status(409).json({ success: false, error: 'ISBN ya en uso' });
    }
  }

  db.libros[idx] = {
    ...db.libros[idx],
    titulo:           titulo           ?? db.libros[idx].titulo,
    isbn:             isbn             ?? db.libros[idx].isbn,
    anio_publicacion: anio_publicacion ?? db.libros[idx].anio_publicacion,
    stock:            stock !== undefined ? Number(stock) : db.libros[idx].stock,
    id_autor:         id_autor         ?? db.libros[idx].id_autor
  };

  res.status(200).json({
    success: true,
    mensaje: 'Libro actualizado',
    datos: db.libros[idx]
  });
};

// DELETE /api/v1/libros/:id
const eliminarLibro = (req, res) => {
  const idx = db.libros.findIndex(l => l.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: 'Libro no encontrado' });
  }
  // Verificar préstamos activos
  const tienePrestamoActivo = db.prestamos.some(
    p => p.id_libro === req.params.id && p.estado === 'activo'
  );
  if (tienePrestamoActivo) {
    return res.status(409).json({
      success: false,
      error: 'No se puede eliminar: el libro tiene préstamos activos'
    });
  }
  const eliminado = db.libros.splice(idx, 1)[0];
  res.status(200).json({
    success: true,
    mensaje: 'Libro eliminado',
    datos: eliminado
  });
};

module.exports = { getLibros, getLibroPorId, crearLibro, actualizarLibro, eliminarLibro };
