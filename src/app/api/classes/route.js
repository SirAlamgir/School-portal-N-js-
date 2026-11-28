import mongoose from 'mongoose';
import { route, json } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { decorate } from '@/server/lib/decorate.js';
import { Class } from '@/server/models/Class.js';
import { Subject } from '@/server/models/Subject.js';
import { Teacher } from '@/server/models/Teacher.js';

// Admin creates a class and assigns the class incharge
export const POST = route(['admin'], async ({ body }) => {
  const { name, section, session, classTeacher } = body;
  if (!name || !String(name).trim()) throw new HttpError(400, 'Class name is required');
  if (await Class.findOne({ name: name.trim(), section: (section || '').trim() })) throw new HttpError(400, 'This class already exists');
  if (classTeacher && !(await Teacher.exists({ _id: classTeacher }))) throw new HttpError(400, 'Selected teacher not found');

  const created = await Class.create({ name: name.trim(), section: (section || '').trim(), session: session || undefined, classTeacher: classTeacher || null });
  return json(created, 201);
});

// Admin: all classes. Teacher: classes where they are incharge or teach a subject.
export const GET = route(['admin', 'teacher'], async ({ user }) => {
  let filter = {};
  if (user.role === 'teacher') {
    const subjectClassIds = await Subject.distinct('classId', { teacherId: new mongoose.Types.ObjectId(user.id) });
    filter = { $or: [{ classTeacher: user.id }, { _id: { $in: subjectClassIds } }] };
  }
  const classes = await Class.find(filter).populate('classTeacher', 'name email').sort({ name: 1, section: 1 }).lean();
  return decorate(classes, user);
});
