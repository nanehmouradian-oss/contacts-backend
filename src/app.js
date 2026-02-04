require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { authenticateJwt } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const contactsRoutes = require('./routes/contacts');

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
    })
  );

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/contacts', authenticateJwt, contactsRoutes);

  app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    res.status(status).json({ message });
  });

  return app;
}

module.exports = { createApp };


