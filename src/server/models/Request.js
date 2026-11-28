import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true }, // who asked
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  decidedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

export const Request = mongoose.models.Request || mongoose.model('Request', requestSchema);
