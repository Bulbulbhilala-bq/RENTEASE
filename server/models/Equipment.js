import mongoose from 'mongoose';
export const CATEGORIES = ['Cameras', 'Lenses', 'Drones', 'Laptops', 'Projectors', 'Microphones', 'Other'];
const s = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
  description: { type: String, required: [true, 'Description is required'], maxlength: 2000 },
  category: { type: String, enum: CATEGORIES, required: [true, 'Category is required'] },
  location: { type: String, required: [true, 'Location is required'], trim: true },
  images: { type: [String], validate: [a => a.length >= 1, 'At least one image is required'] },
  pricePerDay: { type: Number, required: [true, 'Daily price is required'], min: [1, 'Price must be above 0'] },
  securityDeposit: { type: Number, default: 0, min: 0 },
  available: { type: Boolean, default: true },
  ratingAvg: { type: Number, default: 0 }, ratingCount: { type: Number, default: 0 },
}, { timestamps: true });
export default mongoose.model('Equipment', s);
