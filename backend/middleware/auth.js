const jwt = require('jsonwebtoken');

/**
 * JWT Auth Middleware
 * @param {string[]} roles - Allowed roles e.g. ['ADMIN', 'OFFICER']
 *                           Pass empty array to allow any authenticated user
 */
const protect = (roles = []) => (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    if (roles.length > 0 && !roles.includes(decoded.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient permissions' });
    }

    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = protect;
