const prisma = require('../src/lib/prisma');

function futureDate(days = 7) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function buildWorkshop(overrides = {}) {
  return {
    name: 'Ceramics for beginners',
    description: 'Shape your first mug with clay and glaze it',
    category: 'ceramics',
    price: 85000,
    date: futureDate(),
    capacity: 8,
    ...overrides,
  };
}

function buildBooking(workshopId, overrides = {}) {
  return {
    workshopId,
    customerName: 'Laura Gomez',
    email: 'laura@example.com',
    phone: '3001234567',
    seats: 1,
    dataConsent: true,
    ...overrides,
  };
}

async function resetDatabase() {
  await prisma.booking.deleteMany();
  await prisma.workshop.deleteMany();
}

module.exports = { futureDate, buildWorkshop, buildBooking, resetDatabase };
