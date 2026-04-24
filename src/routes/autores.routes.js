const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validar } = require('../middleware/validacion.middleware');
const ctrl = require('../controllers/autores.controller');

const validacionAutor = [
  body('nombre').notEmpty().withMessage('El nombre es obligatorio'),
  body('correo').isEmail().withMessage('Correo electrónico inválido'),
  body('nacionalidad').notEmpty().withMessage('La nacionalidad es obligatoria'),
  body('fecha_nacimiento').isDate().withMessage('Fecha de nacimiento inválida'),
  validar
];

router.get('/',       ctrl.getAutores);
router.get('/:id',    ctrl.getAutorPorId);
router.post('/',      validacionAutor, ctrl.crearAutor);
router.put('/:id',    ctrl.actualizarAutor);
router.delete('/:id', ctrl.eliminarAutor);

module.exports = router;
