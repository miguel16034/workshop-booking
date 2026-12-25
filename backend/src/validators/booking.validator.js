const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{7,10}$/;

function validateBooking(data) {
  const errors = [];
  const { workshopId, customerName, email, phone, seats, dataConsent } = data ?? {};

  if (!Number.isInteger(workshopId) || workshopId < 1) {
    errors.push('workshopId must be a positive integer');
  }
  if (typeof customerName !== 'string' || customerName.trim().length < 3) {
    errors.push('customerName must be at least 3 characters');
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('email must be a valid email address');
  }
  if (typeof phone !== 'string' || !PHONE_REGEX.test(phone)) {
    errors.push('phone must have between 7 and 10 digits');
  }
  if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
    errors.push('seats must be an integer between 1 and 10');
  }
  if (dataConsent !== true) {
    errors.push('dataConsent must be accepted');
  }

  return errors;
}

module.exports = { validateBooking };