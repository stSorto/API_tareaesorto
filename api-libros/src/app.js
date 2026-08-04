// src/app.js
// Configuración de la aplicación Express, separada de server.js
// para poder importarla en las pruebas sin levantar un puerto real.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { checkConnection } = require('./config/db');
const librosRoutes = require('./routes/libros.routes');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Endpoint raíz - información básica de la API
app.get('/', (req, res) => {
  res.json({
    nombre: 'API Libros',
    version: '1.0.0',
    endpoints: ['/health', '/api/libros'],
  });
});

// Endpoint de monitoreo/salud (usado por la plataforma cloud y por
// servicios externos de uptime monitoring)
app.get('/health', async (req, res) => {
  const estado = {
    status: 'ok',
    uptime_segundos: process.uptime(),
    timestamp: new Date().toISOString(),
    entorno: process.env.NODE_ENV || 'development',
    base_de_datos: 'desconocido',
  };

  try {
    await checkConnection();
    estado.base_de_datos = 'conectada';
    return res.status(200).json(estado);
  } catch (err) {
    estado.status = 'degraded';
    estado.base_de_datos = 'desconectada';
    estado.error = err.message;
    // 503 = Service Unavailable, útil para que el monitor externo detecte el fallo
    return res.status(503).json(estado);
  }
});

// Rutas de negocio
app.use('/api/libros', librosRoutes);

// Manejo de ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador de errores centralizado
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
