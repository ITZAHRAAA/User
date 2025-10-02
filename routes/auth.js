const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const User = require('../models/User');
require('dotenv').config();

// POST /auth/register
// Accepts: { username, email, password, role? }
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'username, email and password are required' });

    // check unique
    const existing = await User.findOne({
      where: { [Op.or]: [{ email }, { username }] }
    });
    if (existing) return res.status(400).json({ message: 'username or email already in use' });

    const hashed = await bcrypt.hash(password, 10);
    // NOTE: For the task we allow role in register to create an admin. In production you would restrict this.
    const newUser = await User.create({ username, email, password: hashed, role: role || 'user' });

    const u = newUser.toJSON();
    delete u.password;
    res.status(201).json({ message: 'User registered successfully', user: u });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /auth/login
// Accepts: { email, password }  (you can also allow username if you like)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ message: 'Login success', token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
