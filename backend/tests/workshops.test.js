const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');
const { buildWorkshop, resetDatabase } = require('./helpers');

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('Workshops API', () => {
  test('POST /api/workshops creates a workshop and returns 201', async () => {
    const res = await request(app).post('/api/workshops').send(buildWorkshop());

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.name).toBe('Ceramics for beginners');
  });

  test('POST /api/workshops with invalid data returns 400 with the list of errors', async () => {
    const res = await request(app).post('/api/workshops').send({ name: 'A', price: -5 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid workshop data');
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  test('GET /api/workshops/:id returns 404 when the workshop does not exist', async () => {
    const res = await request(app).get('/api/workshops/9999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Workshop not found');
  });

  test('GET /api/workshops/:id returns 400 when the id is not a number', async () => {
    const res = await request(app).get('/api/workshops/abc');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid id');
  });

  test('DELETE /api/workshops/:id returns 204 and removes the workshop', async () => {
    const created = await request(app).post('/api/workshops').send(buildWorkshop());

    const res = await request(app).delete(`/api/workshops/${created.body.id}`);
    expect(res.status).toBe(204);

    const check = await request(app).get(`/api/workshops/${created.body.id}`);
    expect(check.status).toBe(404);
  });
});
