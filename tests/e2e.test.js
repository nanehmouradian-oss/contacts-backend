const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectToDatabase } = require('../src/config/db');
const { createApp } = require('../src/app');

let mongod;
let app;
let tokenUser1;
let tokenUser2;
let createdContactId;

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await connectToDatabase(uri);
  app = createApp();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongod) {
    await mongod.stop();
  }
});

test('health endpoint', async () => {
  const res = await request(app).get('/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('ok');
});

test('register user1 and login', async () => {
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' });
  expect(reg.status).toBe(201);
  expect(reg.body.token).toBeTruthy();
  tokenUser1 = reg.body.token;

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'alice@example.com', password: 'password123' });
  expect(login.status).toBe(200);
  expect(login.body.token).toBeTruthy();
});

test('register user2', async () => {
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Bob', email: 'bob@example.com', password: 'password123' });
  expect(reg.status).toBe(201);
  tokenUser2 = reg.body.token;
});

test('user1 creates a contact', async () => {
  const res = await request(app)
    .post('/api/contacts')
    .set('Authorization', `Bearer ${tokenUser1}`)
    .send({ name: 'Charlie', email: 'charlie@example.com', phone: '123', notes: 'friend' });
  expect(res.status).toBe(201);
  expect(res.body.contact).toBeTruthy();
  createdContactId = res.body.contact._id;
});

test('user1 lists own contacts and sees 1', async () => {
  const res = await request(app)
    .get('/api/contacts')
    .set('Authorization', `Bearer ${tokenUser1}`);
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.contacts)).toBe(true);
  expect(res.body.contacts.length).toBe(1);
  expect(res.body.contacts[0]._id).toBe(createdContactId);
});

test('user1 updates the contact', async () => {
  const res = await request(app)
    .put(`/api/contacts/${createdContactId}`)
    .set('Authorization', `Bearer ${tokenUser1}`)
    .send({ phone: '555-0000' });
  expect(res.status).toBe(200);
  expect(res.body.contact.phone).toBe('555-0000');
});

test('user2 cannot access user1 contact', async () => {
  const resGet = await request(app)
    .get(`/api/contacts/${createdContactId}`)
    .set('Authorization', `Bearer ${tokenUser2}`);
  expect(resGet.status).toBe(404);

  const resPut = await request(app)
    .put(`/api/contacts/${createdContactId}`)
    .set('Authorization', `Bearer ${tokenUser2}`)
    .send({ phone: '999' });
  expect(resPut.status).toBe(404);

  const resDelete = await request(app)
    .delete(`/api/contacts/${createdContactId}`)
    .set('Authorization', `Bearer ${tokenUser2}`);
  expect(resDelete.status).toBe(404);
});

test('user2 list shows zero contacts', async () => {
  const res = await request(app)
    .get('/api/contacts')
    .set('Authorization', `Bearer ${tokenUser2}`);
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body.contacts)).toBe(true);
  expect(res.body.contacts.length).toBe(0);
});


