function isEmail(value) {
  if (typeof value !== 'string') return false;
  const re =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  return re.test(value);
}

function validateRegistration(body) {
  const { name, email, password } = body || {};
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return 'name is required';
  }
  if (!email || !isEmail(email)) {
    return 'valid email is required';
  }
  if (!password || typeof password !== 'string' || password.length < 8) {
    return 'password must be at least 8 characters';
  }
  return null;
}

function validateLogin(body) {
  const { email, password } = body || {};
  if (!email || !isEmail(email)) {
    return 'valid email is required';
  }
  if (!password) {
    return 'password is required';
  }
  return null;
}

function validateContactCreate(body) {
  const { name, email, phone, notes } = body || {};
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return 'name is required';
  }
  if (email && !isEmail(email)) {
    return 'email must be valid if provided';
  }
  if (phone && typeof phone !== 'string') {
    return 'phone must be a string';
  }
  if (notes && typeof notes !== 'string') {
    return 'notes must be a string';
  }
  return null;
}

function validateContactUpdate(body) {
  const { name, email, phone, notes } = body || {};
  if (email && !isEmail(email)) {
    return 'email must be valid if provided';
  }
  if (name && typeof name !== 'string') {
    return 'name must be a string';
  }
  if (phone && typeof phone !== 'string') {
    return 'phone must be a string';
  }
  if (notes && typeof notes !== 'string') {
    return 'notes must be a string';
  }
  return null;
}

module.exports = {
  validateRegistration,
  validateLogin,
  validateContactCreate,
  validateContactUpdate,
};


