import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { Teacher } from '@/server/models/Teacher.js';
import { Admin } from '@/server/models/Admin.js';
import { Class } from '@/server/models/Class.js';
import { Subject } from '@/server/models/Subject.js';
import { Notification } from '@/server/models/Notification.js';

const clean = (v) => String(v ?? '').toLowerCase().trim();

export const PUT = route(['admin'], async ({ params, body }) => {
  const { name, email, phone, qualification } = body;
  const teacher = await Teacher.findById(params.id);
  if (!teacher) throw new HttpError(404, 'Teacher not found');

  if (email && clean(email) !== teacher.email) {
    const taken = (await Teacher.findOne({ email: clean(email), _id: { $ne: teacher._id } })) || (await Admin.findOne({ email: clean(email) }));
    if (taken) throw new HttpError(400, 'This email is already registered');
    teacher.email = clean(email);
  }
  if (name !== undefined) {
    if (!String(name).trim()) throw new HttpError(400, 'Name cannot be empty');
    teacher.name = String(name).trim();
  }
  if (phone !== undefined) teacher.phone = phone;
  if (qualification !== undefined) teacher.qualification = qualification;
  await teacher.save();

  const obj = teacher.toObject();
  delete obj.password;
  return { message: 'Teacher updated', teacher: obj };
});

export const DELETE = route(['admin'], async ({ params }) => {
  const teacher = await Teacher.findByIdAndDelete(params.id);
  if (!teacher) throw new HttpError(404, 'Teacher not found');
  await Promise.all([
    Class.updateMany({ classTeacher: teacher._id }, { classTeacher: null }),
    Subject.updateMany({ teacherId: teacher._id }, { teacherId: null }),
    Notification.deleteMany({ recipientId: teacher._id })
  ]);
  return { message: 'Teacher removed' };
});
