const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { users } = require('../data/store');

const router = express.Router();

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

router.post('/register', async (req, res, next) => {
  try {
    const { email, password, role, department } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password must be strings.' });
    }

    const existing = users.find((u) => u.email === email.toLowerCase());
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }

    const allowedRoles = ['employee', 'manager', 'admin'];
    const assignedRole = role && allowedRoles.includes(role) ? role : 'employee';

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      id: generateId('user'),
      email: email.toLowerCase(),
      passwordHash,
      role: assignedRole,
      department: department || 'general',
    };

    users.push(newUser);

    const { passwordHash: _, ...safeUser } = newUser;
    return res.status(201).json({ user: safeUser });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = users.find((u) => u.email === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    return res.status(200).json({ token });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
