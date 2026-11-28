import { route, json } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { requireView, requireManage } from '@/server/lib/access.js';
import { Subject } from '@/server/models/Subject.js';
import { Teacher } from '@/server/models/Teacher.js';

const maxes = (body, current = {}) => {
  const theoryMax = body.theoryMax !== undefined ? Number(body.theoryMax) : current.theoryMax ?? 100;
  const practicalMax = body.practicalMax !== undefined ? Number(body.practicalMax) : current.practicalMax ?? 0;
  if (!Number.isFinite(theoryMax) || theoryMax < 1 || theoryMax > 1000) throw new HttpError(400, 'Theory total marks must be between 1 and 1000');
  if (!Number.isFinite(practicalMax) || practicalMax < 0 || practicalMax > 1000) throw new HttpError(400, 'Practical total marks must be between 0 and 1000');
  return { theoryMax, practicalMax };
};

// Class incharge (or admin) adds a subject to the class and picks its teacher
export const POST = route(['admin', 'teacher'], async ({ user, body }) => {
  const { name, classId, teacherId } = body;
  if (!name || !String(name).trim() || !classId) throw new HttpError(400, 'Subject name and class are required');
  await requireManage(classId, user);
  if (teacherId && !(await Teacher.exists({ _id: teacherId, isActive: true }))) throw new HttpError(400, 'Selected teacher not found or deactivated');
  if (await Subject.findOne({ name: name.trim(), classId })) throw new HttpError(400, 'This subject already exists in this class');
  const subject = await Subject.create({ name: name.trim(), classId, teacherId: teacherId || null, ...maxes(body) });
  return json(subject, 201);
});

export const GET = route(['admin', 'teacher'], async ({ user, query }) => {
  if (!query.classId) throw new HttpError(400, 'classId is required');
  await requireView(query.classId, user);
  return Subject.find({ classId: query.classId }).populate('teacherId', 'name email').sort({ createdAt: 1 });
});
