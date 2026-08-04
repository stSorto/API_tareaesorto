// src/routes/libros.routes.js
const { Router } = require('express');
const { listarLibros, obtenerLibro, crearLibro } = require('../controllers/libros.controller');

const router = Router();

router.get('/', listarLibros);
router.get('/:id', obtenerLibro);
router.post('/', crearLibro);

module.exports = router;
