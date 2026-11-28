import bcrypt from 'bcryptjs';
import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { Teacher } from '@/server/models/Teacher.js';

export const PATCH = route(['admin'], async ({ params, body }) => {
  const { password } = body;
  if (!password || password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');
  const teacher = await Teacher.findById(params.id);
  if (!teacher) throw new HttpError(404, 'Teacher not found');
  teacher.password = await bcrypt.hash(password, 10);
  await teacher.save();
  return { message: 'Password updated', loginDetails: { email: teacher.email, password } };
});
