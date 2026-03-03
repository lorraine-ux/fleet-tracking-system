const jwt = require('jsonwebtoken');

// simple middleware to verify JWT token in Authorization header
module.exports = (req, res, next) => {
  const authHeader = req.headers['authorization'] || req.headers['Authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'No authorization header' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Malformed authorization header' });
  }

  const token = parts[1];
  const secret = process.env.JWT_SECRET || 'supersecret';
  jwt.verify(token, secret, (err, payload) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    // attach user information to request for downstream handlers
    req.user = payload;
    next();
  });
};
