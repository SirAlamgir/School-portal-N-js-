import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { requireView } from '@/server/lib/access.js';
import { Mark } from '@/server/models/Mark.js';

// Marks of a class. Subject teachers only receive their own subjects; incharge / admin get everything.
export const GET = route(['admin', 'teacher'], async ({ user, params, query }) => {
  const acc = await requireView(params.classId, user);
  const filter = { classId: acc.cls._id };
  if (query.subjectId) filter.subjectId = query.subjectId;
  if (!acc.canManage) {
    if (query.subjectId && !acc.subjectIds.includes(String(query.subjectId))) throw new HttpError(403, 'This is not your subject');
    filter.subjectId = query.subjectId || { $in: acc.subjectIds };
  }
  return Mark.find(filter).lean();
});
