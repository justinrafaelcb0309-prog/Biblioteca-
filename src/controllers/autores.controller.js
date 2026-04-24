const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');

const getAutores = (req, res) => {
  res.status(200).json({
    success: true,
    total: db.autores.length,
    datos: db.autores
  });
};

const getAutorPorId = (req, res) => {
  const autor = db.autores.find(a => a.id === req.params.id);
  if (!autor) {
    return res.status(404).json({ success: false, error: 'Autor no encontrado' });
  }
  const libros = db.libros.filter(l => l.id_autor === autor.id);
  res.status(200).json({
    success: true,
    datos: { ...autor, libros }
  });
};

const crearAutor = (req, res) => {
  const { nombre, correo, nacionalidad, fecha_nacimiento } = req.body;

  if (db.autores.find(a => a.correo === correo)) {
    return res.status(409).json({
      success: false,
      error: 'Ya existe un autor con ese correo'
    });
  }

  const nuevoAutor = {
    id: uuidv4(),
    nombre,
    correo,
    nacionalidad,
    fecha_nacimiento
  };

  db.autores.push(nuevoAutor);
  res.status(201).json({
    success: true,
    mensaje: 'Autor creado exitosamente',
    datos: nuevoAutor
  });
};

const actualizarAutor = (req, res) => {
  const idx = db.autores.findIndex(a => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: 'Autor no encontrado' });
  }
  const { nombre, correo, nacionalidad, fecha_nacimiento } = req.body;

  if (correo && correo !== db.autores[idx].correo) {
    if (db.autores.find(a => a.correo === correo)) {
      return res.status(409).json({ success: false, error: 'Correo ya en uso' });
    }
  }

  db.autores[idx] = {
    ...db.autores[idx],
    nombre:           nombre           ?? db.autores[idx].nombre,
    correo:           correo           ?? db.autores[idx].correo,
    nacionalidad:     nacionalidad     ?? db.autores[idx].nacionalidad,
    fecha_nacimiento: fecha_nacimiento ?? db.autores[idx].fecha_nacimiento
  };

  res.status(200).json({ success: true, mensaje: 'Autor actualizado', datos: db.autores[idx] });
};

const eliminarAutor = (req, res) => {
  const idx = db.autores.findIndex(a => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, error: 'Autor no encontrado' });
  }
  const tieneLibros = db.libros.some(l => l.id_autor === req.params.id);
  if (tieneLibros) {
    return res.status(409).json({
      success: false,
      error: 'No se puede eliminar: el autor tiene libros registrados'
    });
  }
  const eliminado = db.autores.splice(idx, 1)[0];
  res.status(200).json({ success: true, mensaje: 'Autor eliminado', datos: eliminado });
};

module.exports = { getAutores, getAutorPorId, crearAutor, actualizarAutor, eliminarAutor };
