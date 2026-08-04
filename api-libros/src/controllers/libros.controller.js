// src/controllers/libros.controller.js
const { pool } = require('../config/db');

// GET /api/libros - lista todos los libros
async function listarLibros(req, res) {
  try {
    const { rows } = await pool.query(
      'SELECT id, titulo, autor, anio_publicacion, genero, disponible, creado_en FROM libros ORDER BY id DESC'
    );
    res.json({ total: rows.length, libros: rows });
  } catch (err) {
    console.error('Error al listar libros:', err.message);
    res.status(500).json({ error: 'Error interno al consultar los libros' });
  }
}

// GET /api/libros/:id - obtiene un libro por id
async function obtenerLibro(req, res) {
  const { id } = req.params;
  try {
    const { rows } = await pool.query('SELECT * FROM libros WHERE id = $1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Libro no encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener libro:', err.message);
    res.status(500).json({ error: 'Error interno al consultar el libro' });
  }
}

// POST /api/libros - crea un nuevo libro
async function crearLibro(req, res) {
  const { titulo, autor, anio_publicacion, genero, disponible } = req.body;

  if (!titulo || !autor) {
    return res.status(400).json({ error: 'Los campos "titulo" y "autor" son obligatorios' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO libros (titulo, autor, anio_publicacion, genero, disponible)
       VALUES ($1, $2, $3, $4, COALESCE($5, TRUE))
       RETURNING *`,
      [titulo, autor, anio_publicacion || null, genero || null, disponible]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Error al crear libro:', err.message);
    res.status(500).json({ error: 'Error interno al crear el libro' });
  }
}

module.exports = { listarLibros, obtenerLibro, crearLibro };
