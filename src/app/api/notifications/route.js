import { route } from '@/server/http.js';
import { buildClassResults } from '@/server/lib/marks.js';
import { Notification } from '@/server/models/Notification.js';
import { Class } from '@/server/models/Class.js';

/**
 * Notification centre.
 *  - items  : stored messages (new student requests, request decisions)
 *  - alerts : live "marks missing" alerts for the classes where the user is incharge (admin: all classes).
 *             Calculated on the spot, so they disappear the moment the marks are entered.
 */
export const GET = route(['teacher', 'admin'], async ({ user }) => {
  const items = user.role === 'teacher' ? await Notification.find({ recipientId: user.id }).sort({ createdAt: -1 }).limit(50).lean() : [];
  const classes = await Class.find(user.role === 'admin' ? {} : { classTeacher: user.id }).lean();
  const alerts = [];
  for (const cls of classes) {
    const { missing } = await buildClassResults(cls);
    for (const m of missing) {
      const who = m.teacherName || 'No teacher assigned';
      const label = `${cls.name}${cls.section ? ' - ' + cls.section : ''}`;
      alerts.push({
        classId: cls._id, className: label, subjectId: m.subjectId, subjectName: m.subjectName,
        teacherName: m.teacherName, missingCount: m.missingCount, students: m.students,
        message: m.students
          ? `${who} has not entered ${m.subjectName} marks of ${m.students.map((s) => `${s.name} (s/o ${s.fatherName})`).join(', ')} in ${label}.`
          : `${who} has not entered ${m.subjectName} marks of ${m.missingCount} students in ${label}.`
      });
    }
  }
  return { items, alerts, unread: items.filter((n) => !n.isRead).length + alerts.length };
});
