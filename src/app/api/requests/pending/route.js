import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { classAccess } from '@/server/lib/access.js';
import { Request } from '@/server/models/Request.js';
import { Class } from '@/server/models/Class.js';

// Class incharge: pending requests (optionally for one class)
export const GET = route(['admin', 'teacher'], async ({ user, query }) => {
  let classIds;
  if (query.classId) {
    const acc = await classAccess(query.classId, user);
    if (!acc.canManage) throw new HttpError(403, 'Only the class incharge can see requests');
    classIds = [acc.cls._id];
  } else if (user.role === 'admin') {
    classIds = await Class.distinct('_id');
  } else {
    classIds = await Class.distinct('_id', { classTeacher: user.id });
  }
  const requests = await Request.find({ classId: { $in: classIds }, status: 'pending' })
    .populate('studentId').populate('teacherId', 'name email').populate('classId', 'name section').sort({ createdAt: -1 });
  return requests.filter((r) => r.studentId);
});
