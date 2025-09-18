const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (token == null) {
    return res.sendStatus(401); // Unauthorized
  }

  // In a real application, use a secret from environment variables
  const secret = process.env.JWT_SECRET || 'YOUR_JWT_SECRET_PLACEHOLDER';

  jwt.verify(token, secret, (err, user) => {
    if (err) {
      return res.sendStatus(403); // Forbidden - token is invalid
    }
    req.user = user; // e.g., { id: 123, role: 'manager' }
    next();
  });
};

const isManager = (req, res, next) => {
    if (req.user && req.user.role === 'manager') {
        return next();
    }
    return res.status(403).json({ message: 'Access denied. Manager role required.' });
};

module.exports = {
    authenticateToken,
    isManager
};
