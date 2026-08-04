// tests/health.test.js
// Prueba básica usada por el pipeline de CI/CD para validar que la
// aplicación arranca correctamente antes de desplegar.
const request = require('supertest');
const app = require('../src/app');

describe('GET /health', () => {
  it('responde con status 200 o 503 y un cuerpo JSON válido', async () => {
    const res = await request(app).get('/health');
    expect([200, 503]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('status');
    expect(res.body).toHaveProperty('timestamp');
  });
});

describe('GET /ruta-inexistente', () => {
  it('responde 404 para rutas no definidas', async () => {
    const res = await request(app).get('/ruta-inexistente');
    expect(res.statusCode).toBe(404);
  });
});
