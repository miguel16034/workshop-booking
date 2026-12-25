const prisma = require('../lib/prisma');
const HttpError = require('../utils/http-error');
const { validateWorkshop } = require('../validators/workshop.validator');

function toWorkshopData(data) {
  return {
    name: data.name.trim(),
    description: data.description.trim(),
    category: data.category,
    price: data.price,
    date: new Date(data.date),
    capacity: data.capacity,
  };
}

function assertValid(data) {
  const errors = validateWorkshop(data);
  if (errors.length > 0) {
    throw new HttpError(400, 'Invalid workshop data', errors);
  }
}

function sumSeats(bookings) {
  return bookings.reduce((total, booking) => total + booking.seats, 0);
}

async function listWorkshops() {
  const workshops = await prisma.workshop.findMany({
    orderBy: { date: 'asc' },
    include: { bookings: { select: { seats: true } } },
  });
  return workshops.map(({ bookings, ...workshop }) => {
    const bookedSeats = sumSeats(bookings);
    return { ...workshop, bookedSeats, availableSeats: workshop.capacity - bookedSeats };
  });
}

async function getWorkshopById(id) {
  const workshop = await prisma.workshop.findUnique({
    where: { id },
    include: { bookings: true },
  });
  if (!workshop) {
    throw new HttpError(404, 'Workshop not found');
  }
  const bookedSeats = sumSeats(workshop.bookings);
  return { ...workshop, bookedSeats, availableSeats: workshop.capacity - bookedSeats };
}

async function createWorkshop(data) {
  assertValid(data);
  return prisma.workshop.create({ data: toWorkshopData(data) });
}

async function updateWorkshop(id, data) {
  const current = await getWorkshopById(id);
  assertValid(data);
  if (data.capacity < current.bookedSeats) {
    throw new HttpError(400, 'Capacity cannot be lower than the seats already booked', [
      `booked seats: ${current.bookedSeats}`,
    ]);
  }
  return prisma.workshop.update({ where: { id }, data: toWorkshopData(data) });
}

async function deleteWorkshop(id) {
  await getWorkshopById(id);
  await prisma.workshop.delete({ where: { id } });
}

module.exports = {
  listWorkshops,
  getWorkshopById,
  createWorkshop,
  updateWorkshop,
  deleteWorkshop,
};