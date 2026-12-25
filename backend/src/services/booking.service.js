const prisma = require('../lib/prisma');
const HttpError = require('../utils/http-error');
const { validateBooking } = require('../validators/booking.validator');

function assertValid(data) {
  const errors = validateBooking(data);
  if (errors.length > 0) {
    throw new HttpError(400, 'Invalid booking data', errors);
  }
}

function toBookingData(data) {
  return {
    workshopId: data.workshopId,
    customerName: data.customerName.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone,
    seats: data.seats,
    dataConsent: data.dataConsent,
  };
}

// Business rule: a booking can't exceed the workshop's remaining seats
async function assertSeatsAvailable(tx, workshopId, seats, excludeBookingId = null) {
  const workshop = await tx.workshop.findUnique({ where: { id: workshopId } });
  if (!workshop) {
    throw new HttpError(404, 'Workshop not found');
  }
  if (workshop.date <= new Date()) {
    throw new HttpError(400, 'This workshop has already taken place');
  }

  const result = await tx.booking.aggregate({
    _sum: { seats: true },
    where: {
      workshopId,
      ...(excludeBookingId && { NOT: { id: excludeBookingId } }),
    },
  });
  const bookedSeats = result._sum.seats ?? 0;
  const availableSeats = workshop.capacity - bookedSeats;

  if (seats > availableSeats) {
    throw new HttpError(400, 'Not enough seats available', [`available seats: ${availableSeats}`]);
  }
}

async function listBookings(workshopId) {
  return prisma.booking.findMany({
    where: workshopId ? { workshopId } : undefined,
    orderBy: { createdAt: 'desc' },
    include: { workshop: { select: { id: true, name: true, date: true } } },
  });
}

async function getBookingById(id) {
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { workshop: { select: { id: true, name: true, date: true } } },
  });
  if (!booking) {
    throw new HttpError(404, 'Booking not found');
  }
  return booking;
}

async function createBooking(data) {
  assertValid(data);
  return prisma.$transaction(async (tx) => {
    await assertSeatsAvailable(tx, data.workshopId, data.seats);
    return tx.booking.create({ data: toBookingData(data) });
  });
}

async function updateBooking(id, data) {
  await getBookingById(id);
  assertValid(data);
  return prisma.$transaction(async (tx) => {
    await assertSeatsAvailable(tx, data.workshopId, data.seats, id);
    return tx.booking.update({ where: { id }, data: toBookingData(data) });
  });
}

async function deleteBooking(id) {
  await getBookingById(id);
  await prisma.booking.delete({ where: { id } });
}

module.exports = {
  listBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
};