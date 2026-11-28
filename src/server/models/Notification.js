import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['student_request', 'request_result', 'system'], default: 'system' },
  classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', default: null },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

notificationSchema.index({ recipientId: 1, createdAt: -1 });

export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
