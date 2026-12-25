const express = require('express');
const cors = require('cors');
const workshopRoutes = require('./routes/workshop.routes');
const bookingRoutes = require('./routes/booking.routes');
const HttpError = require('./utils/http-error');

const app = express();

app.use(cors());
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/workshops', workshopRoutes);
app.use('/api/bookings', bookingRoutes);

// Any route that doesn't exist
app.use((req, res, next) => {
  next(new HttpError(404, 'Route not found'));
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;

