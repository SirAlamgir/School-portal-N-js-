import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { route, json } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { Admin } from '@/server/models/Admin.js';
import { Teacher } from '@/server/models/Teacher.js';

const sign = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '12h' });

// One login for everyone: admin credentials -> admin, otherwise a teacher account.
export const POST = route(null, async ({ body }) => {
  const { email, password } = body;
  if (!email || !password) throw new HttpError(400, 'Email and password are required');
  const mail = String(email).toLowerCase().trim();

  const admin = await Admin.findOne({ email: mail });
  if (admin) {
    if (!(await bcrypt.compare(password, admin.password))) throw new HttpError(400, 'Invalid email or password');
    admin.lastLogin = new Date();
    await admin.save();
    return { token: sign(admin._id, 'admin'), user: { id: admin._id, name: admin.name, email: admin.email, role: 'admin' } };
  }

  const teacher = await Teacher.findOne({ email: mail });
  if (!teacher || !(await bcrypt.compare(password, teacher.password))) throw new HttpError(400, 'Invalid email or password');
  if (!teacher.isActive) throw new HttpError(403, 'Your account has been deactivated by admin. Please contact the school.');

  teacher.isLoggedIn = true;
  teacher.lastLogin = new Date();
  teacher.lastSeen = new Date();
  await teacher.save();
  return { token: sign(teacher._id, 'teacher'), user: { id: teacher._id, name: teacher.name, email: teacher.email, role: 'teacher' } };
});
