const HttpError = require('./http-error');

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, 'Invalid id');
  }
  return id;
}

module.exports = parseId;