import bcrypt from 'bcryptjs';
import { route, json } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { Teacher } from '@/server/models/Teacher.js';
import { Admin } from '@/server/models/Admin.js';
import { Class } from '@/server/models/Class.js';
import { Subject } from '@/server/models/Subject.js';
import { Student } from '@/server/models/Student.js';

const ONLINE_WINDOW_MS = 3 * 60 * 1000;
const clean = (v) => String(v ?? '').toLowerCase().trim();
const label = (c) => (c ? `${c.name}${c.section ? ' - ' + c.section : ''}` : '-');

// Admin creates a teacher account and gets the login details back
export const POST = route(['admin'], async ({ user, body }) => {
  const { name, email, password, phone, qualification } = body;
  if (!name || !email || !password) throw new HttpError(400, 'Name, email and password are required');
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');
  const mail = clean(email);
  if ((await Teacher.findOne({ email: mail })) || (await Admin.findOne({ email: mail }))) throw new HttpError(400, 'This email is already registered');

  const teacher = await Teacher.create({
    name: name.trim(), email: mail, password: await bcrypt.hash(password, 10),
    phone: phone || '', qualification: qualification || '', createdBy: user.id
  });
  const obj = teacher.toObject();
  delete obj.password;
  return json({ message: 'Teacher account created', loginDetails: { email: teacher.email, password }, teacher: obj }, 201);
});

// Admin: every teacher with status, online state and assigned classes / subjects
export const GET = route(['admin'], async () => {
  const [teachers, classes, subjects, counts] = await Promise.all([
    Teacher.find().select('-password').sort({ createdAt: -1 }).lean(),
    Class.find().lean(),
    Subject.find().populate('classId', 'name section').lean(),
    Student.aggregate([{ $match: { status: 'approved', isActive: true } }, { $group: { _id: '$classId', count: { $sum: 1 } } }])
  ]);
  const countMap = Object.fromEntries(counts.map((s) => [String(s._id), s.count]));

  return teachers.map((t) => ({
    ...t,
    isOnline: Boolean(t.isActive && t.isLoggedIn && t.lastSeen && Date.now() - new Date(t.lastSeen).getTime() < ONLINE_WINDOW_MS),
    assignedClasses: classes.filter((c) => String(c.classTeacher) === String(t._id))
      .map((c) => ({ _id: c._id, label: label(c), students: countMap[String(c._id)] || 0 })),
    assignedSubjects: subjects.filter((s) => String(s.teacherId) === String(t._id))
      .map((s) => ({ _id: s._id, name: s.name, classId: s.classId?._id, label: `${s.name} (${label(s.classId)})` }))
  }));
});
