import { createHmac, timingSafeEqual } from 'node:crypto';
import Booking from '../models/Booking.js';
import { notifyBooking } from '../services/notifications.js';

export default async function paymentWebhook(req, res) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !Buffer.isBuffer(req.body)) return res.sendStatus(503);
  const received = req.headers['x-razorpay-signature'];
  if (!received) return res.sendStatus(400);
  const expected = createHmac('sha256', secret).update(req.body).digest();
  let supplied;
  try { supplied = Buffer.from(received, 'hex'); } catch { return res.sendStatus(400); }
  if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) return res.sendStatus(400);

  let event;
  try { event = JSON.parse(req.body.toString('utf8')); } catch { return res.sendStatus(400); }
  if (event.event !== 'order.paid') return res.sendStatus(200);
  const order = event.payload?.order?.entity;
  const payment = event.payload?.payment?.entity;
  if (!order?.id || !payment?.id || payment.order_id !== order.id || payment.status !== 'captured' || payment.amount !== order.amount || order.currency !== 'INR') return res.sendStatus(400);
  const booking = await Booking.findOneAndUpdate(
    { paymentOrderId: order.id, status: 'Approved', paymentStatus: 'Unpaid', rentalTotal: order.amount / 100 },
    { $set: { paymentStatus: 'Paid', paymentId: payment.id, paidAt: new Date() } },
    { new: true },
  );
  if (booking) {
    const full = await Booking.findById(booking._id).populate('equipment', 'name').populate('renter', 'name email').populate('owner', 'name email');
    await notifyBooking(full, 'RentEase payment received', 'Payment confirmed', [`${full.equipment.name}`, `Rental payment received: INR ${full.rentalTotal}`, `Booking dates: ${full.startDate.toLocaleDateString('en-IN')} to ${full.endDate.toLocaleDateString('en-IN')}`]);
  }
  res.sendStatus(200);
}
