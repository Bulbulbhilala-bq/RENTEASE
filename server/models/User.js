import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const s = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  password: { type: String, required: true, minlength: [8, 'Password must be at least 8 characters'], select: false },
  phone: String, city: String, bio: { type: String, maxlength: 300 },
  resetToken: { type: String, select: false }, resetExpires: { type: Date, select: false },
}, { timestamps: true });
s.pre('save', async function (next) { if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12); next(); });
s.methods.matches = function (p) { return bcrypt.compare(p, this.password); };
s.methods.toJSON = function () { const o = this.toObject(); delete o.password; delete o.resetToken; delete o.resetExpires; return o; };
export default mongoose.model('User', s);
