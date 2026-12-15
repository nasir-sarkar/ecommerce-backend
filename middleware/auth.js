import jwt from 'jsonwebtoken';

const getJwtSecret = () => process.env.JWT_SECRET;

export const generateToken = (payload) => {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
};

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

export const requireSeller = (req, res, next) => {
  if (req.user?.role !== 'seller') {
    return res.status(403).json({ success: false, message: 'Seller access required' });
  }
  next();
};

export const requireAdminOrSeller = (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'seller') {
    return res.status(403).json({ success: false, message: 'Admin or seller access required' });
  }
  next();
};