import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', default: null },
  theoryMax: { type: Number, default: 100, min: 1 },
  practicalMax: { type: Number, default: 0, min: 0 }, // 0 = subject has no practical
  createdAt: { type: Date, default: Date.now }
});

subjectSchema.index({ classId: 1, name: 1 }, { unique: true });

export const Subject = mongoose.models.Subject || mongoose.model('Subject', subjectSchema);
