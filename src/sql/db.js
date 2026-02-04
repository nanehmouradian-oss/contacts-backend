const Database = require('better-sqlite3');

let db;

function initSqliteDatabase(filePath = process.env.SQLITE_PATH || 'data.sqlite') {
  if (db) return db;
  db = new Database(filePath);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_contacts_owner ON contacts(owner_user_id);
  `);
  return db;
}

function getDb() {
  if (!db) throw new Error('SQLite DB not initialized. Call initSqliteDatabase() first.');
  return db;
}

// Users
function createUser({ name, email, passwordHash }) {
  const stmt = getDb().prepare(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)'
  );
  const info = stmt.run(name, email.toLowerCase(), passwordHash);
  return findUserById(info.lastInsertRowid);
}

function findUserByEmail(email) {
  const stmt = getDb().prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
  return stmt.get(email.toLowerCase());
}

function findUserById(id) {
  const stmt = getDb().prepare('SELECT id, name, email, password_hash FROM users WHERE id = ?');
  return stmt.get(id);
}

// Contacts
function createContact(ownerUserId, { name, email, phone, notes }) {
  const stmt = getDb().prepare(
    'INSERT INTO contacts (owner_user_id, name, email, phone, notes) VALUES (?, ?, ?, ?, ?)'
  );
  const info = stmt.run(ownerUserId, name, email || null, phone || null, notes || null);
  return getContact(ownerUserId, info.lastInsertRowid);
}

function listContacts(ownerUserId) {
  const stmt = getDb().prepare(
    'SELECT id, owner_user_id, name, email, phone, notes, created_at, updated_at FROM contacts WHERE owner_user_id = ? ORDER BY datetime(created_at) DESC'
  );
  return stmt.all(ownerUserId);
}

function getContact(ownerUserId, id) {
  const stmt = getDb().prepare(
    'SELECT id, owner_user_id, name, email, phone, notes, created_at, updated_at FROM contacts WHERE id = ? AND owner_user_id = ?'
  );
  return stmt.get(id, ownerUserId);
}

function updateContact(ownerUserId, id, { name, email, phone, notes }) {
  // Build dynamic SET
  const fields = [];
  const values = [];
  if (name !== undefined) { fields.push('name = ?'); values.push(name); }
  if (email !== undefined) { fields.push('email = ?'); values.push(email); }
  if (phone !== undefined) { fields.push('phone = ?'); values.push(phone); }
  if (notes !== undefined) { fields.push('notes = ?'); values.push(notes); }
  if (fields.length === 0) return getContact(ownerUserId, id);

  fields.push("updated_at = datetime('now')");
  const sql = `UPDATE contacts SET ${fields.join(', ')} WHERE id = ? AND owner_user_id = ?`;
  values.push(id, ownerUserId);
  const stmt = getDb().prepare(sql);
  const info = stmt.run(...values);
  if (info.changes === 0) return null;
  return getContact(ownerUserId, id);
}

function deleteContact(ownerUserId, id) {
  const stmt = getDb().prepare('DELETE FROM contacts WHERE id = ? AND owner_user_id = ?');
  const info = stmt.run(id, ownerUserId);
  return info.changes > 0;
}

module.exports = {
  initSqliteDatabase,
  getDb,
  createUser,
  findUserByEmail,
  findUserById,
  createContact,
  listContacts,
  getContact,
  updateContact,
  deleteContact,
};


