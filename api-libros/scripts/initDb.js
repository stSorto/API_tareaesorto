// scripts/initDb.js
// Ejecuta sql/init.sql contra la base de datos configurada en las
// variables de entorno. Uso: npm run db:init
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('../src/config/db');

async function main() {
  const sqlPath = path.join(__dirname, '..', 'sql', 'init.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log('Ejecutando sql/init.sql ...');
  await pool.query(sql);
  console.log('Base de datos inicializada correctamente.');
  await pool.end();
}

main().catch((err) => {
  console.error('Error al inicializar la base de datos:', err.message);
  process.exit(1);
});
