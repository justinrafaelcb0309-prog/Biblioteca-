const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');

const getPrestamos = (req, res) => {
  const { estado } = req.query;
  let resultado = [...db.prestamos];
  if (estado) {
    resultado = resultado.filter(p => p.estado === estado);
  }
  res.status(200).json({ success: true, total: resultado.length, datos: resultado });
};

const getPrestamoPorId = (req, res) => {
  const prestamo = db.prestamos.find(p => p.id === req.params.id);
  if (!prestamo) {
    return res.status(404).json({ success: false, error: 'Préstamo no encontrado' });
  }
  const libro = db.libros.find(l => l.id === prestamo.id_libro);
  res.status(200).json({
    success: true,
    datos: { ...prestamo, libro: libro || null }
  });
};

const crearPrestamo = (req, res) => {
  const { id_libro, nombre_usuario, correo_usuario, fecha_devolucion } = req.body;

  const libro = db.libros.find(l => l.id === id_libro);
  if (!libro) {
    return res.status(404).json({ success: false, error: 'Libro no encontrado' });
  }
  if (libro.disponibles <= 0) {
    return res.status(409).json({ success: false, error: 'No hay ejemplares disponibles' });
  }

  // Verificar fecha de devolución futura
  const hoy = new Date();
  const fechaDev = new Date(fecha_devolucion);
  if (fechaDev <= hoy) {
    return res.status(400).json({
      success: false,
      error: 'La fecha de devolución debe ser posterior a hoy'
    });
  }

  const nuevoPrestamo = {
    id: uuidv4(),
    id_libro,
    nombre_usuario,
    correo_usuario,
    fecha_prestamo: hoy.toISOString().split('T')[0],
    fecha_devolucion,
    estado: 'activo'
  };

  db.prestamos.push(nuevoPrestamo);
  libro.disponibles -= 1;

  res.status(201).json({
    success: true,
    mensaje: 'Préstamo creado exitosamente',
    datos: nuevoPrestamo
  });
};

const devolverLibro = (req, res) => {
  const prestamo = db.prestamos.find(p => p.id === req.params.id);
  if (!prestamo) {
    return res.status(404).json({ success: false, error: 'Préstamo no encontrado' });
  }
  if (prestamo.estado === 'devuelto') {
    return res.status(409).json({ success: false, error: 'El libro ya fue devuelto' });
  }

  prestamo.estado = 'devuelto';
  prestamo.fecha_devolucion_real = new Date().toISOString().split('T')[0];

  const libro = db.libros.find(l => l.id === prestamo.id_libro);
  if (libro) libro.disponibles += 1;

  res.status(200).json({
    success: true,
    mensaje: 'Devolución registrada exitosamente',
    datos: prestamo
  });
};

module.exports = { getPrestamos, getPrestamoPorId, crearPrestamo, devolverLibro };
