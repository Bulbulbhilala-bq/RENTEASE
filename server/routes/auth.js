import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { protect, wrap, fail } from '../middleware/auth.js';
import { sendEmail } from '../services/notifications.js';
const r = Router();
const sign = u => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: u });

r.post('/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email: String(email).toLowerCase() })) throw fail(409, 'Email already registered');
  res.status(201).json(sign(await User.create({ name, email, password })));
}));
r.post('/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() }).select('+password');
  if (!u || !(await u.matches(String(req.body.password)))) throw fail(401, 'Incorrect email or password');
  res.json(sign(u));
}));
r.post('/forgot', wrap(async (req, res) => {
  const u = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (u) {
    const t = crypto.randomBytes(32).toString('hex');
    u.resetToken = crypto.createHash('sha256').update(t).digest('hex');
    u.resetExpires = Date.now() + 36e5;
    await u.save({ validateBeforeSave: false });
    const resetUrl = `${process.env.CLIENT_URL}/reset/${t}`;
    if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
      await sendEmail({ to: u.email, subject: 'Reset your RentEase password', title: 'Password reset requested', lines: [`Use this link within one hour: ${resetUrl}`, 'If you did not request a password reset, you can ignore this email.'] });
    } else if (process.env.NODE_ENV !== 'production') console.log(`Reset link: ${resetUrl}`);
  }
  res.json({ message: 'If that email exists, a reset link has been sent' });
}));
r.post('/reset/:token', wrap(async (req, res) => {
  const h = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const u = await User.findOne({ resetToken: h, resetExpires: { $gt: Date.now() } });
  if (!u) throw fail(400, 'Reset link is invalid or expired');
  u.password = req.body.password; u.resetToken = u.resetExpires = undefined;
  await u.save();
  res.json(sign(u));
}));
r.get('/me', protect, (req, res) => res.json(req.user));
r.put('/me', protect, wrap(async (req, res) => {
  for (const k of ['name', 'phone', 'city', 'bio']) if (req.body[k] !== undefined) req.user[k] = req.body[k];
  res.json(await req.user.save());
}));
export default r;
