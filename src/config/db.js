const { initSqliteDatabase } = require('../sql/db');

function connectToDatabase() {
  // Initialize SQLite DB (file path via SQLITE_PATH or defaults to data.sqlite)
  initSqliteDatabase();
  return Promise.resolve();
}

module.exports = { connectToDatabase };


