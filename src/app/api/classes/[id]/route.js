import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { requireView } from '@/server/lib/access.js';
import { decorate } from '@/server/lib/decorate.js';
import { Class } from '@/server/models/Class.js';
import { Subject } from '@/server/models/Subject.js';
import { Student } from '@/server/models/Student.js';
import { Mark } from '@/server/models/Mark.js';
import { Request } from '@/server/models/Request.js';

export const GET = route(['admin', 'teacher'], async ({ user, params }) => {
  await requireView(params.id, user);
  const cls = await Class.findById(params.id).populate('classTeacher', 'name email').lean();
  const [full] = await decorate([cls], user);
  return full;
});

export const PATCH = route(['admin'], async ({ params, body }) => {
  const { name, section, session, classTeacher } = body;
  const cls = await Class.findById(params.id);
  if (!cls) throw new HttpError(404, 'Class not found');
  if (name !== undefined) cls.name = String(name).trim();
  if (section !== undefined) cls.section = String(section).trim();
  if (session !== undefined) cls.session = session;
  if (classTeacher !== undefined) cls.classTeacher = classTeacher || null;
  if (await Class.findOne({ _id: { $ne: cls._id }, name: cls.name, section: cls.section })) throw new HttpError(400, 'This class already exists');
  await cls.save();
  return cls;
});

export const DELETE = route(['admin'], async ({ params }) => {
  const cls = await Class.findByIdAndDelete(params.id);
  if (!cls) throw new HttpError(404, 'Class not found');
  await Promise.all([
    Subject.deleteMany({ classId: cls._id }), Student.deleteMany({ classId: cls._id }),
    Mark.deleteMany({ classId: cls._id }), Request.deleteMany({ classId: cls._id })
  ]);
  return { message: 'Class deleted' };
});
