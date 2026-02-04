Contacts Backend API
====================

Quick start
-----------

1) Install dependencies:

```bash
npm install
```

2) Create a .env file in the project root with:

```bash
JWT_SECRET=replace-with-a-long-random-string
# Optional (defaults to data.sqlite)
# SQLITE_PATH=./data.sqlite
```

3) Start the server:

```bash
npm start
```

API
---

- POST /api/auth/register { name, email, password } → { token, user }
- POST /api/auth/login { email, password } → { token, user }
- GET /api/contacts (Auth) → { contacts }
- POST /api/contacts (Auth) { name, email?, phone?, notes? } → { contact }
- GET /api/contacts/:id (Auth) → { contact }
- PUT /api/contacts/:id (Auth) { name?, email?, phone?, notes? } → { contact }
- DELETE /api/contacts/:id (Auth) → 204

