const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validar } = require('../middleware/validacion.middleware');
const ctrl = require('../controllers/prestamos.controller');

const validacionPrestamo = [
  body('id_libro').notEmpty().withMessage('El id_libro es obligatorio'),
  body('nombre_usuario').notEmpty().withMessage('El nombre del usuario es obligatorio'),
  body('correo_usuario').isEmail().withMessage('Correo del usuario inválido'),
  body('fecha_devolucion').isDate().withMessage('Fecha de devolución inválida'),
  validar
];

router.get('/',          ctrl.getPrestamos);
router.get('/:id',       ctrl.getPrestamoPorId);
router.post('/',         validacionPrestamo, ctrl.crearPrestamo);
router.put('/:id/devolver', ctrl.devolverLibro);

module.exports = router;
