import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { Teacher } from '@/server/models/Teacher.js';

export const PATCH = route(['admin'], async ({ params }) => {
  const teacher = await Teacher.findById(params.id);
  if (!teacher) throw new HttpError(404, 'Teacher not found');
  teacher.isActive = !teacher.isActive;
  if (!teacher.isActive) { teacher.isLoggedIn = false; teacher.lastLogout = new Date(); }
  await teacher.save();
  const obj = teacher.toObject();
  delete obj.password;
  return { message: teacher.isActive ? 'Teacher activated' : 'Teacher deactivated', teacher: obj };
});
