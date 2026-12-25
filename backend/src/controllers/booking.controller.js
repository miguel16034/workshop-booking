const service = require('../services/booking.service');
const parseId = require('../utils/parse-id');

async function list(req, res) {
  const workshopId = req.query.workshopId ? parseId(req.query.workshopId) : undefined;
  res.status(200).json(await service.listBookings(workshopId));
}

async function getById(req, res) {
  res.status(200).json(await service.getBookingById(parseId(req.params.id)));
}

async function create(req, res) {
  res.status(201).json(await service.createBooking(req.body));
}

async function update(req, res) {
  res.status(200).json(await service.updateBooking(parseId(req.params.id), req.body));
}

async function remove(req, res) {
  await service.deleteBooking(parseId(req.params.id));
  res.status(204).send();
}

module.exports = { list, getById, create, update, remove };