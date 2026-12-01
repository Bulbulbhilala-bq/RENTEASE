import mongoose from 'mongoose';
const s = new mongoose.Schema({
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true, index: true },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true }, endDate: { type: Date, required: true },
  days: Number, rentalTotal: Number, securityDeposit: Number,
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Completed'], default: 'Pending' },
  paymentStatus: { type: String, enum: ['NotRequired', 'Unpaid', 'Paid'], default: 'NotRequired' },
  paymentOrderId: String, paymentId: String, paidAt: Date,
  reviewed: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model('Booking', s);
