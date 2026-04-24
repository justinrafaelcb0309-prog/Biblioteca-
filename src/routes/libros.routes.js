const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validar } = require('../middleware/validacion.middleware');
const ctrl = require('../controllers/libros.controller');

const validacionLibro = [
  body('titulo').notEmpty().withMessage('El título es obligatorio'),
  body('isbn').notEmpty().withMessage('El ISBN es obligatorio'),
  body('anio_publicacion')
    .isInt({ min: 1000, max: new Date().getFullYear() })
    .withMessage('Año de publicación inválido'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('El stock no puede ser negativo'),
  validar
];

router.get('/',      ctrl.getLibros);
router.get('/:id',   ctrl.getLibroPorId);
router.post('/',     validacionLibro, ctrl.crearLibro);
router.put('/:id',   ctrl.actualizarLibro);
router.delete('/:id',ctrl.eliminarLibro);

module.exports = router;
