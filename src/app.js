require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ─── Rutas ───────────────────────────────────────────────────
const libroRoutes   = require('./routes/libros.routes');
const autorRoutes   = require('./routes/autores.routes');
const prestamoRoutes = require('./routes/prestamos.routes');

app.use('/api/v1/libros',    libroRoutes);
app.use('/api/v1/autores',   autorRoutes);
app.use('/api/v1/prestamos', prestamoRoutes);

// ─── Ruta raíz ───────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Biblioteca - AWOS Unidad III',
    version: '1.0.0',
    endpoints: [
      '/api/v1/libros',
      '/api/v1/autores',
      '/api/v1/prestamos'
    ]
  });
});

// ─── Manejo de rutas no encontradas ──────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// ─── Manejo global de errores ─────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: err.message
  });
});

// ─── Servidor ────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Modo: ${process.env.NODE_ENV}`);
});

module.exports = app;
