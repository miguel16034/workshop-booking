const service = require('../services/workshop.service');
const parseId = require('../utils/parse-id');

async function list(req, res) {
  res.status(200).json(await service.listWorkshops());
}

async function getById(req, res) {
  res.status(200).json(await service.getWorkshopById(parseId(req.params.id)));
}

async function create(req, res) {
  res.status(201).json(await service.createWorkshop(req.body));
}

async function update(req, res) {
  res.status(200).json(await service.updateWorkshop(parseId(req.params.id), req.body));
}

async function remove(req, res) {
  await service.deleteWorkshop(parseId(req.params.id));
  res.status(204).send();
}

module.exports = { list, getById, create, update, remove };