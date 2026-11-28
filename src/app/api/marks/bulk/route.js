import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { classAccess } from '@/server/lib/access.js';
import { cleanMark } from '@/server/lib/marks.js';
import { Mark } from '@/server/models/Mark.js';
import { Student } from '@/server/models/Student.js';
import { Subject } from '@/server/models/Subject.js';

/**
 * Save marks of one subject for many students at once.
 * body: { classId, subjectId, entries: [{ studentId, theory, practical }] }
 * Only a number (within the subject total) or A / a is accepted; anything else rejects the whole save.
 */
export const PUT = route(['admin', 'teacher'], async ({ user, body }) => {
  const { classId, subjectId, entries } = body;
  if (!classId || !subjectId || !Array.isArray(entries)) throw new HttpError(400, 'classId, subjectId and entries are required');

  const acc = await classAccess(classId, user);
  const subject = await Subject.findOne({ _id: subjectId, classId });
  if (!subject) throw new HttpError(404, 'Subject not found in this class');
  const owns = acc.isAdmin || acc.isIncharge || String(subject.teacherId) === String(user.id);
  if (!owns) throw new HttpError(403, 'You can only enter marks of your own subject');

  const students = await Student.find({ classId, status: 'approved', isActive: true }).select('_id name');
  const studentMap = new Map(students.map((s) => [String(s._id), s]));

  const errors = [];
  const ops = [];
  for (const e of entries) {
    const st = studentMap.get(String(e.studentId));
    if (!st) { errors.push({ studentId: e.studentId, field: 'student', message: 'Student is not in this class' }); continue; }
    let theory = '';
    let practical = '';
    try { theory = cleanMark(e.theory, subject.theoryMax, 'Theory'); }
    catch (m) { errors.push({ studentId: e.studentId, field: 'theory', message: `${st.name} - ${m}` }); }
    try { practical = subject.practicalMax > 0 ? cleanMark(e.practical, subject.practicalMax, 'Practical') : ''; }
    catch (m) { errors.push({ studentId: e.studentId, field: 'practical', message: `${st.name} - ${m}` }); }

    ops.push({
      updateOne: {
        filter: { studentId: st._id, subjectId: subject._id },
        update: { $set: { classId, theory, practical, enteredBy: user.role === 'teacher' ? user.id : null, updatedAt: new Date() } },
        upsert: true
      }
    });
  }
  if (errors.length) throw new HttpError(400, 'Some marks are not valid', { errors });
  if (ops.length) await Mark.bulkWrite(ops);
  return { message: 'Marks saved', saved: ops.length };
});
