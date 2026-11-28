import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  fatherName: { type: String, required: true, trim: true },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
  rollNumber: { type: String, default: '', trim: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: '' },
  dob: { type: Date, default: null },
  bForm: { type: String, default: '' },        // B-Form / CNIC of the child
  fatherCnic: { type: String, default: '' },
  contact: { type: String, default: '' },      // parent / guardian phone
  address: { type: String, default: '' },
  // 'pending' = added by a subject teacher, waiting for the class incharge
  status: { type: String, enum: ['pending', 'approved'], default: 'approved' },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', default: null },
  createdAt: { type: Date, default: Date.now }
});

studentSchema.index({ classId: 1, status: 1 });

export const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);
