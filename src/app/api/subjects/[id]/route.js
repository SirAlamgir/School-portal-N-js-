import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { requireManage } from '@/server/lib/access.js';
import { Subject } from '@/server/models/Subject.js';
import { Teacher } from '@/server/models/Teacher.js';
import { Mark } from '@/server/models/Mark.js';

const maxes = (body, current) => {
  const theoryMax = body.theoryMax !== undefined ? Number(body.theoryMax) : current.theoryMax;
  const practicalMax = body.practicalMax !== undefined ? Number(body.practicalMax) : current.practicalMax;
  if (!Number.isFinite(theoryMax) || theoryMax < 1 || theoryMax > 1000) throw new HttpError(400, 'Theory total marks must be between 1 and 1000');
  if (!Number.isFinite(practicalMax) || practicalMax < 0 || practicalMax > 1000) throw new HttpError(400, 'Practical total marks must be between 0 and 1000');
  return { theoryMax, practicalMax };
};

export const PATCH = route(['admin', 'teacher'], async ({ user, params, body }) => {
  const subject = await Subject.findById(params.id);
  if (!subject) throw new HttpError(404, 'Subject not found');
  await requireManage(subject.classId, user);

  const { name, teacherId } = body;
  if (name !== undefined) {
    if (!String(name).trim()) throw new HttpError(400, 'Subject name cannot be empty');
    if (await Subject.findOne({ _id: { $ne: subject._id }, classId: subject.classId, name: name.trim() })) throw new HttpError(400, 'This subject already exists in this class');
    subject.name = name.trim();
  }
  if (teacherId !== undefined) {
    if (teacherId && !(await Teacher.exists({ _id: teacherId, isActive: true }))) throw new HttpError(400, 'Selected teacher not found or deactivated');
    subject.teacherId = teacherId || null;
  }
  Object.assign(subject, maxes(body, subject));
  await subject.save();
  return subject;
});

export const DELETE = route(['admin', 'teacher'], async ({ user, params }) => {
  const subject = await Subject.findById(params.id);
  if (!subject) throw new HttpError(404, 'Subject not found');
  await requireManage(subject.classId, user);
  await Mark.deleteMany({ subjectId: subject._id });
  await subject.deleteOne();
  return { message: 'Subject removed' };
});
