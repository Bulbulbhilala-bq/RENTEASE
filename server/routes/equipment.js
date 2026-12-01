import { Router } from 'express';
import Equipment from '../models/Equipment.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { upload, uploadImages } from '../config/cloudinary.js';
import { protect, wrap, fail } from '../middleware/auth.js';
const r = Router();
const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

r.get('/', wrap(async (req, res) => {
  const { q, category, location, minPrice, maxPrice, sort, limit = 24, page = 1 } = req.query;
  const f = { available: true };
  if (q) f.name = new RegExp(esc(q), 'i');
  if (category) f.category = category;
  if (location) f.location = new RegExp(esc(location), 'i');
  if (minPrice || maxPrice) f.pricePerDay = { ...(minPrice && { $gte: +minPrice }), ...(maxPrice && { $lte: +maxPrice }) };
  const order = sort === 'price_asc' ? { pricePerDay: 1 } : sort === 'price_desc' ? { pricePerDay: -1 } : sort === 'rating' ? { ratingAvg: -1 } : { createdAt: -1 };
  const l = Math.min(+limit, 50);
  const [items, total] = await Promise.all([
    Equipment.find(f).sort(order).skip((page - 1) * l).limit(l).populate('owner', 'name city'), Equipment.countDocuments(f)]);
  res.json({ items, total });
}));
r.get('/mine', protect, wrap(async (req, res) => res.json(await Equipment.find({ owner: req.user._id }).sort('-createdAt'))));
r.get('/:id', wrap(async (req, res) => {
  const item = await Equipment.findById(req.params.id).populate('owner', 'name city bio createdAt');
  if (!item) throw fail(404, 'Equipment not found');
  const [reviews, booked] = await Promise.all([
    Review.find({ equipment: item._id }).sort('-createdAt').limit(30).populate('reviewer', 'name'),
    Booking.find({ equipment: item._id, status: { $in: ['Pending', 'Approved'] }, endDate: { $gte: new Date() } }).select('startDate endDate -_id')]);
  res.json({ item, reviews, booked });
}));
const pick = b => ({ name: b.name, description: b.description, category: b.category, location: b.location,
  pricePerDay: b.pricePerDay, securityDeposit: b.securityDeposit || 0, available: b.available !== 'false' && b.available !== false });
r.post('/', protect, upload.array('images', 5), wrap(async (req, res) => {
  const images = await uploadImages(req.files);
  res.status(201).json(await Equipment.create({ ...pick(req.body), images, owner: req.user._id }));
}));
r.put('/:id', protect, upload.array('images', 5), wrap(async (req, res) => {
  const item = await Equipment.findOne({ _id: req.params.id, owner: req.user._id });
  if (!item) throw fail(404, 'Listing not found');
  Object.assign(item, pick({ ...item.toObject(), ...req.body }));
  if (req.files?.length) item.images = await uploadImages(req.files);
  res.json(await item.save());
}));
r.delete('/:id', protect, wrap(async (req, res) => {
  if (await Booking.exists({ equipment: req.params.id, status: { $in: ['Pending', 'Approved'] } }))
    throw fail(409, 'Resolve open bookings before deleting');
  const d = await Equipment.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!d) throw fail(404, 'Listing not found');
  res.json({ message: 'Deleted' });
}));
export default r;
