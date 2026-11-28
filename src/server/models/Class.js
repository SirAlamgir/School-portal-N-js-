import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
  name: { type: String, required: true },            // "10th"
  section: { type: String, default: '' },            // "A"
  session: { type: String, default: '2025-26' },
  classTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', default: null },
  createdAt: { type: Date, default: Date.now }
});

classSchema.index({ name: 1, section: 1 }, { unique: true });

export const Class = mongoose.models.Class || mongoose.model('Class', classSchema);