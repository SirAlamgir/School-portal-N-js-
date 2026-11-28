import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { Admin } from '@/server/models/Admin.js';
import { Teacher } from '@/server/models/Teacher.js';

export const GET = route(['admin', 'teacher'], async ({ user }) => {
  if (user.role === 'admin') {
    const admin = await Admin.findById(user.id).select('-password');
    if (!admin) throw new HttpError(401, 'Account not found');
    return { id: admin._id, ...admin.toObject(), role: 'admin' };
  }
  const teacher = await Teacher.findById(user.id).select('-password');
  return { id: teacher._id, ...teacher.toObject(), role: 'teacher' };
});
