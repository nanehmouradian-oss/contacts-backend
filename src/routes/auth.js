const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { validateRegistration, validateLogin } = require('../utils/validators');
const { createUser, findUserByEmail } = require('../sql/db');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  const validationError = validateRegistration({ name, email, password });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }
  const existing = findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = createUser({ name, email, passwordHash });
  const token = jwt.sign(
    {},
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  return res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const validationError = validateLogin({ email, password });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }
  const user = findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = jwt.sign(
    {},
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

module.exports = router;


