import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  qualification: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  isLoggedIn: { type: Boolean, default: false },
  lastLogin: { type: Date, default: null },
  lastLogout: { type: Date, default: null },
  lastSeen: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  createdAt: { type: Date, default: Date.now }
});

export const Teacher = mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
