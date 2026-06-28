const jwt = require('jsonwebtoken');
const { users } = require('../data/store');

function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.find((u) => u.id === payload.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found.' });
    }
    
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      department: user.department,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired.' });
    }
    return res.status(401).json({ error: 'Invalid token.' });
  }
}

module.exports = authenticate;
