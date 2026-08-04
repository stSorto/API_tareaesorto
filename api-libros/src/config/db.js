// src/config/db.js
// Pool de conexión a PostgreSQL. Toda credencial proviene de variables de
// entorno (.env en local, "Environment Variables" en la plataforma cloud).
require('dotenv').config();
const { Pool } = require('pg');

const useSsl = process.env.PG_SSL === 'true';

// Preferimos DATABASE_URL (formato que generan Render/Railway automáticamente).
// Si no existe, armamos la conexión con variables separadas (útil en local).
const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    }
  : {
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT) || 5432,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    };

const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  // Evita que un error de conexión inesperado tumbe el proceso completo
  console.error('Error inesperado en el pool de PostgreSQL:', err.message);
});

/**
 * Verifica la conexión a la base de datos.
 * Se usa en el endpoint /health y al iniciar el servidor.
 */
async function checkConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}

module.exports = { pool, checkConnection };
