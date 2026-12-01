import { Router } from 'express';
import Booking from '../models/Booking.js';
import Equipment from '../models/Equipment.js';
import { protect, wrap, fail } from '../middleware/auth.js';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { notifyBooking } from '../services/notifications.js';
const r = Router();
r.use(protect);
const DAY = 864e5;
const day = d => { const x = new Date(d); x.setUTCHours(0, 0, 0, 0); return x; };

r.post('/', wrap(async (req, res) => {
  const eq = await Equipment.findById(req.body.equipment);
  if (!eq || !eq.available) throw fail(400, 'Equipment is not available');
  if (eq.owner.equals(req.user._id)) throw fail(400, 'You cannot rent your own equipment');
  const start = day(req.body.startDate), end = day(req.body.endDate);
  if (isNaN(start) || isNaN(end)) throw fail(400, 'Choose valid dates');
  if (start < day(new Date())) throw fail(400, 'Start date cannot be in the past');
  if (end < start) throw fail(400, 'End date must be on or after start date');
  // Overlap: existing.start <= new.end AND existing.end >= new.start
  if (await Booking.exists({ equipment: eq._id, status: { $in: ['Pending', 'Approved'] }, startDate: { $lte: end }, endDate: { $gte: start } }))
    throw fail(409, 'These dates are already booked');
  const days = Math.round((end - start) / DAY) + 1;
  const booking = await Booking.create({ equipment: eq._id, renter: req.user._id, owner: eq.owner,
    startDate: start, endDate: end, days, rentalTotal: days * eq.pricePerDay, securityDeposit: eq.securityDeposit, paymentStatus: 'Unpaid' });
  const full = await Booking.findById(booking._id).populate('equipment', 'name').populate('renter', 'name email').populate('owner', 'name email');
  await notifyBooking(full, 'New booking request', 'You have a new booking request', [`${full.equipment.name}`, `${start.toLocaleDateString('en-IN')} to ${end.toLocaleDateString('en-IN')}`, 'Sign in to RentEase to view the request.']);
  res.status(201).json(booking);
}));
const list = filter => wrap(async (req, res) => res.json(
  await Booking.find(filter(req)).sort('-createdAt').populate('equipment', 'name images location pricePerDay')
    .populate('renter', 'name email phone').populate('owner', 'name')));
r.get('/mine', list(req => ({ renter: req.user._id })));
r.get('/requests', list(req => ({ owner: req.user._id })));
r.post('/:id/payment-order', wrap(async (req, res) => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw fail(503, 'Online payments are not configured yet');
  const b = await Booking.findOne({ _id: req.params.id, renter: req.user._id }).populate('equipment', 'name');
  if (!b) throw fail(404, 'Booking not found');
  if (b.status !== 'Approved') throw fail(400, 'Payment is available after the owner approves the booking');
  if (b.paymentStatus !== 'Unpaid') throw fail(400, b.paymentStatus === 'Paid' ? 'This booking is already paid' : 'No online payment is due for this booking');
  const amount = Math.round(b.rentalTotal * 100);
  if (!Number.isSafeInteger(amount) || amount < 100) throw fail(400, 'Payment amount must be at least ₹1');
  const rp = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, currency: 'INR', receipt: `bk_${String(b._id).slice(-16)}_${Date.now()}`, notes: { bookingId: String(b._id) } }),
  });
  const order = await rp.json();
  if (!rp.ok) { console.error('Razorpay order error:', order); throw fail(502, 'Could not start payment. Please try again.'); }
  b.paymentOrderId = order.id; await b.save();
  res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID, equipment: b.equipment.name });
}));
r.post('/:id/verify-payment', wrap(async (req, res) => {
  if (!process.env.RAZORPAY_KEY_SECRET) throw fail(503, 'Online payments are not configured yet');
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
  const b = await Booking.findOne({ _id: req.params.id, renter: req.user._id });
  if (!b) throw fail(404, 'Booking not found');
  if (b.paymentStatus === 'Paid') return res.json({ message: 'Payment already verified', paymentStatus: b.paymentStatus });
  if (b.status !== 'Approved' || !b.paymentOrderId || b.paymentOrderId !== orderId || !paymentId || !signature) throw fail(400, 'Payment details do not match this booking');
  const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest();
  let supplied;
  try { supplied = Buffer.from(signature, 'hex'); } catch { throw fail(400, 'Invalid payment signature'); }
  if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) throw fail(400, 'Payment signature could not be verified');
  const rp = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')}` },
  });
  const payment = await rp.json();
  if (!rp.ok || payment.order_id !== orderId || payment.status !== 'captured' || payment.amount !== Math.round(b.rentalTotal * 100)) throw fail(400, 'Payment is not captured for the expected amount');
  const updated = await Booking.findOneAndUpdate({ _id: b._id, paymentStatus: 'Unpaid', paymentOrderId: orderId, status: 'Approved' }, { $set: { paymentId, paymentStatus: 'Paid', paidAt: new Date() } }, { new: true });
  if (updated) {
  const full = await Booking.findById(b._id).populate('equipment', 'name').populate('renter', 'name email').populate('owner', 'name email');
  await notifyBooking(full, 'RentEase payment received', 'Payment confirmed', [`${full.equipment.name}`, `Rental payment received: ₹${full.rentalTotal}`, `Booking dates: ${full.startDate.toLocaleDateString('en-IN')} to ${full.endDate.toLocaleDateString('en-IN')}`]);
  }
  const current = updated || await Booking.findById(b._id);
  res.json({ message: 'Payment verified', paymentStatus: current.paymentStatus });
}));
r.patch('/:id/status', wrap(async (req, res) => {
  const b = await Booking.findOne({ _id: req.params.id, owner: req.user._id });
  if (!b) throw fail(404, 'Booking not found');
  const next = req.body.status;
  const ok = { Pending: ['Approved', 'Rejected'], Approved: ['Completed'] }[b.status] || [];
  if (!ok.includes(next)) throw fail(400, `Cannot change ${b.status} booking to ${next}`);
  if (next === 'Completed' && b.paymentStatus === 'Unpaid') throw fail(400, 'The renter must complete payment before the booking can be marked returned');
  if (next === 'Approved' && await Booking.exists({ _id: { $ne: b._id }, equipment: b.equipment, status: 'Approved', startDate: { $lte: b.endDate }, endDate: { $gte: b.startDate } }))
    throw fail(409, 'Dates overlap with an approved booking');
  if (next === 'Rejected' && b.paymentStatus === 'Paid') throw fail(400, 'Paid bookings cannot be rejected. Process a refund first.');
  b.status = next;
  await b.save();
  const full = await Booking.findById(b._id).populate('equipment', 'name').populate('renter', 'name email').populate('owner', 'name email');
  await notifyBooking(full, `Booking ${next.toLowerCase()}`, `Your booking was ${next.toLowerCase()}`, [`${full.equipment.name}`, `${full.startDate.toLocaleDateString('en-IN')} to ${full.endDate.toLocaleDateString('en-IN')}`, next === 'Approved' ? 'Sign in to RentEase to complete the rental payment.' : 'Sign in to RentEase to view the updated booking.']);
  res.json(b);
}));
export default r;
