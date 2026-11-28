import { route } from '@/server/http.js';
import { Teacher } from '@/server/models/Teacher.js';

export const POST = route(['teacher'], async ({ user }) => {
  await Teacher.findByIdAndUpdate(user.id, { isLoggedIn: false, lastLogout: new Date() });
  return { message: 'Logged out' };
});
