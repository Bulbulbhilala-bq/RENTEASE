import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import auth from './routes/auth.js';
import equipment from './routes/equipment.js';
import bookings from './routes/bookings.js';
import reviews from './routes/reviews.js';
import messages from './routes/messages.js';
import paymentWebhook from './routes/paymentWebhook.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.post('/api/payments/razorpay-webhook', express.raw({ type: 'application/json' }), (req, res, next) => paymentWebhook(req, res).catch(next));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', auth);
app.use('/api/equipment', equipment);
app.use('/api/bookings', bookings);
app.use('/api/reviews', reviews);
app.use('/api/messages', messages);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message });
  if (err.code === 11000) return res.status(409).json({ message: 'Already exists' });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
});
await mongoose.connect(process.env.MONGO_URI);

export default app;