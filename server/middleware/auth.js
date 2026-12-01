import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export const protect = async (req, res, next) => {
  try {
    const t = req.headers.authorization?.split(' ')[1];
    if (!t) return res.status(401).json({ message: 'Please log in' });
    req.user = await User.findById(jwt.verify(t, process.env.JWT_SECRET).id);
    if (!req.user) return res.status(401).json({ message: 'Account not found' });
    next();
  } catch { res.status(401).json({ message: 'Session expired, log in again' }); }
};
export const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
export const fail = (status, message) => Object.assign(new Error(message), { status });
