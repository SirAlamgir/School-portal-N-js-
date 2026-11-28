import { Subject } from '../models/Subject.js';
import { Student } from '../models/Student.js';
import { Request } from '../models/Request.js';

// Adds subjects, student counts, pending requests and "my role" to a list of classes.
export async function decorate(classes, user) {
  const ids = classes.map((c) => c._id);
  const [subjects, counts, pending] = await Promise.all([
    Subject.find({ classId: { $in: ids } }).populate('teacherId', 'name email').sort({ createdAt: 1 }).lean(),
    Student.aggregate([{ $match: { classId: { $in: ids }, status: 'approved', isActive: true } }, { $group: { _id: '$classId', count: { $sum: 1 } } }]),
    Request.aggregate([{ $match: { classId: { $in: ids }, status: 'pending' } }, { $group: { _id: '$classId', count: { $sum: 1 } } }])
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  const pendMap = Object.fromEntries(pending.map((c) => [String(c._id), c.count]));

  return classes.map((c) => {
    const subs = subjects.filter((s) => String(s.classId) === String(c._id));
    const isIncharge = user.role === 'teacher' && String(c.classTeacher?._id || c.classTeacher) === String(user.id);
    const mine = user.role === 'teacher' ? subs.filter((s) => String(s.teacherId?._id) === String(user.id)) : [];
    return {
      ...c,
      subjects: subs,
      studentCount: countMap[String(c._id)] || 0,
      pendingRequests: isIncharge || user.role === 'admin' ? pendMap[String(c._id)] || 0 : 0,
      myRole: { isIncharge, subjectIds: mine.map((s) => String(s._id)) }
    };
  });
}
