import mongoose from 'mongoose';

// Stored as strings so 'A' (absent) can sit next to numbers. '' = not entered yet.
const markSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  theory: { type: String, default: '' },
  practical: { type: String, default: '' },
  enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', default: null },
  updatedAt: { type: Date, default: Date.now }
});

markSchema.index({ studentId: 1, subjectId: 1 }, { unique: true });
markSchema.index({ classId: 1 });

export const Mark = mongoose.models.Mark || mongoose.model('Mark', markSchema);
