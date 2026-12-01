import mongoose from 'mongoose';
const s = new mongoose.Schema({
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true, index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  lastMessage: { type: String, default: '' },
}, { timestamps: true });
s.index({ equipment: 1, renter: 1 }, { unique: true });
export default mongoose.model('Conversation', s);
