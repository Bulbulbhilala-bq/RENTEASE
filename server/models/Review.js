import mongoose from 'mongoose';
const s = new mongoose.Schema({
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', index: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', unique: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, maxlength: 500 },
}, { timestamps: true });
export default mongoose.model('Review', s);
