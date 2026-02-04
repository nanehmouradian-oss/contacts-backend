const express = require('express');
const { validateContactCreate, validateContactUpdate } = require('../utils/validators');
const {
  createContact,
  listContacts,
  getContact,
  updateContact,
  deleteContact,
} = require('../sql/db');

const router = express.Router();

router.get('/', async (req, res) => {
  const ownerUserId = Number(req.user.id);
  const contacts = listContacts(ownerUserId);
  return res.json({ contacts });
});

router.post('/', async (req, res) => {
  const { name, email, phone, notes } = req.body || {};
  const validationError = validateContactCreate({ name, email, phone, notes });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }
  const ownerUserId = Number(req.user.id);
  const created = createContact(ownerUserId, { name, email, phone, notes });
  return res.status(201).json({ contact: created });
});

router.get('/:id', async (req, res) => {
  const ownerUserId = Number(req.user.id);
  const contact = getContact(ownerUserId, Number(req.params.id));
  if (!contact) {
    return res.status(404).json({ message: 'Not found' });
  }
  return res.json({ contact });
});

router.put('/:id', async (req, res) => {
  const { name, email, phone, notes } = req.body || {};
  const validationError = validateContactUpdate({ name, email, phone, notes });
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }
  const ownerUserId = Number(req.user.id);
  const updated = updateContact(ownerUserId, Number(req.params.id), { name, email, phone, notes });
  if (!updated) {
    return res.status(404).json({ message: 'Not found' });
  }
  return res.json({ contact: updated });
});

router.delete('/:id', async (req, res) => {
  const ownerUserId = Number(req.user.id);
  const ok = deleteContact(ownerUserId, Number(req.params.id));
  if (!ok) {
    return res.status(404).json({ message: 'Not found' });
  }
  return res.status(204).send();
});

module.exports = router;


