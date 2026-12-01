import { Router } from 'express';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Equipment from '../models/Equipment.js';
import { protect, wrap, fail } from '../middleware/auth.js';
const r = Router();
r.use(protect);
const belongs = (c, user) => c.owner.equals(user) || c.renter.equals(user);

r.get('/', wrap(async (req, res) => {
  const list = await Conversation.find({ $or: [{ owner: req.user._id }, { renter: req.user._id }] })
    .sort('-updatedAt').populate('equipment', 'name images location').populate('owner renter', 'name');
  res.json(list);
}));
r.post('/start', wrap(async (req, res) => {
  const item = await Equipment.findById(req.body.equipment);
  if (!item || !item.available) throw fail(404, 'Listing is not available');
  if (item.owner.equals(req.user._id)) throw fail(400, 'You cannot message yourself about your listing');
  let c = await Conversation.findOne({ equipment: item._id, renter: req.user._id });
  if (!c) {
    try { c = await Conversation.create({ equipment: item._id, owner: item.owner, renter: req.user._id }); }
    catch (e) { if (e.code !== 11000) throw e; c = await Conversation.findOne({ equipment: item._id, renter: req.user._id }); }
  }
  res.status(201).json(c);
}));
r.get('/:id', wrap(async (req, res) => {
  const c = await Conversation.findById(req.params.id).populate('equipment', 'name images location').populate('owner renter', 'name');
  if (!c || !belongs(c, req.user._id)) throw fail(404, 'Conversation not found');
  const messages = await Message.find({ conversation: c._id }).sort('createdAt').limit(100).populate('sender', 'name');
  res.json({ conversation: c, messages });
}));
r.post('/:id', wrap(async (req, res) => {
  const c = await Conversation.findById(req.params.id);
  if (!c || !belongs(c, req.user._id)) throw fail(404, 'Conversation not found');
  const text = String(req.body.text || '').trim();
  if (!text || text.length > 2000) throw fail(400, 'Message must be between 1 and 2000 characters');
  const message = await Message.create({ conversation: c._id, sender: req.user._id, text });
  c.lastMessage = text.slice(0, 200); await c.save();
  res.status(201).json(await message.populate('sender', 'name'));
}));
export default r;
