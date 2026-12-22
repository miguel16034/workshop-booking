const CATEGORIES = ['ceramics', 'painting', 'crafts'];

function validateWorkshop(data) {
  const errors = [];
  const { name, description, category, price, date, capacity } = data ?? {};

  if (typeof name !== 'string' || name.trim().length < 3) {
    errors.push('name must be at least 3 characters');
  }
  if (typeof description !== 'string' || description.trim().length < 10) {
    errors.push('description must be at least 10 characters');
  }
  if (!CATEGORIES.includes(category)) {
    errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
  }
  if (!Number.isInteger(price) || price < 0) {
    errors.push('price must be a non-negative integer');
  }
  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.push('capacity must be an integer greater than 0');
  }

  const parsedDate = new Date(date);
  if (!date || Number.isNaN(parsedDate.getTime())) {
    errors.push('date must be a valid ISO date');
  } else if (parsedDate <= new Date()) {
    errors.push('date must be in the future');
  }

  return errors;
}

module.exports = { validateWorkshop, CATEGORIES };