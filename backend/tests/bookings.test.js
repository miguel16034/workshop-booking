const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');
const { buildWorkshop, buildBooking, resetDatabase } = require('./helpers');

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

async function createWorkshop(overrides) {
  const res = await request(app).post('/api/workshops').send(buildWorkshop(overrides));
  return res.body;
}

describe('Bookings API', () => {
  test('POST /api/bookings creates a booking and reduces available seats', async () => {
    const workshop = await createWorkshop({ capacity: 8 });

    const res = await request(app).post('/api/bookings').send(buildBooking(workshop.id, { seats: 3 }));
    expect(res.status).toBe(201);

    const check = await request(app).get(`/api/workshops/${workshop.id}`);
    expect(check.body.bookedSeats).toBe(3);
    expect(check.body.availableSeats).toBe(5);
  });

  test('POST /api/bookings returns 400 when there are not enough seats', async () => {
    const workshop = await createWorkshop({ capacity: 4 });
    await request(app).post('/api/bookings').send(buildBooking(workshop.id, { seats: 3 }));

    const res = await request(app).post('/api/bookings').send(buildBooking(workshop.id, { seats: 2 }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Not enough seats available');
  });

  test('POST /api/bookings returns 400 without data consent', async () => {
    const workshop = await createWorkshop();

    const res = await request(app)
      .post('/api/bookings')
      .send(buildBooking(workshop.id, { dataConsent: false }));

    expect(res.status).toBe(400);
    expect(res.body.details).toContain('dataConsent must be accepted');
  });

  test('POST /api/bookings returns 404 when the workshop does not exist', async () => {
    const res = await request(app).post('/api/bookings').send(buildBooking(9999));

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Workshop not found');
  });

  test('PUT /api/workshops/:id does not allow capacity below booked seats', async () => {
    const workshop = await createWorkshop({ capacity: 8 });
    await request(app).post('/api/bookings').send(buildBooking(workshop.id, { seats: 5 }));

    const res = await request(app)
      .put(`/api/workshops/${workshop.id}`)
      .send(buildWorkshop({ capacity: 4 }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Capacity cannot be lower than the seats already booked');
  });
});
