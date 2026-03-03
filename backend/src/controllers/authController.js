const userService = require('../services/userService');
const bcrypt = require('bcrypt');

exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }
    const user = await userService.findByUsername(username);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    // sign a JWT that the frontend can store and send back on each request
    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_SECRET || 'supersecret';
    const token = jwt.sign(
      { id: user.id, username: user.username },
      secret,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'ok',
      user: { id: user.id, username: user.username },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/auth/register
exports.register = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  try {
    const existing = await userService.findByUsername(username);
    if (existing) {
      return res.status(409).json({ message: 'Username already taken' });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await userService.create({ username, password_hash: hash });

    const jwt = require('jsonwebtoken');
    const secret = process.env.JWT_SECRET || 'supersecret';
    const token = jwt.sign(
      { id: user.id, username: user.username },
      secret,
      { expiresIn: '1h' }
    );
    res.status(201).json({ user: { id: user.id, username: user.username }, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
