require('dotenv').config();

const { connectToDatabase } = require('./config/db');
const { createApp } = require('./app');

const port = process.env.PORT || 3000;

connectToDatabase(process.env.MONGODB_URI)
  .then(() => {
    const app = createApp();
    app.listen(port, () => {
      console.log(`API listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });


