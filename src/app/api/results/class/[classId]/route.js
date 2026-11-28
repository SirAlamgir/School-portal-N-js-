import { route } from '@/server/http.js';
import { requireManage } from '@/server/lib/access.js';
import { buildClassResults } from '@/server/lib/marks.js';
import { Class } from '@/server/models/Class.js';

// Class incharge (or admin): the combined result of the whole class
export const GET = route(['admin', 'teacher'], async ({ user, params }) => {
  const acc = await requireManage(params.classId, user);
  const cls = await Class.findById(acc.cls._id).populate('classTeacher', 'name').lean();
  const { subjects, rows, missing } = await buildClassResults(cls);
  const complete = rows.filter((r) => r.percentage !== null);
  return {
    class: cls,
    subjects: subjects.map((s) => ({ _id: s._id, name: s.name, theoryMax: s.theoryMax, practicalMax: s.practicalMax, teacherName: s.teacherId?.name || null })),
    rows,
    missing,
    summary: {
      students: rows.length,
      complete: complete.length,
      incomplete: rows.length - complete.length,
      passed: rows.filter((r) => r.result === 'Pass').length,
      failed: rows.filter((r) => r.result === 'Fail').length,
      average: complete.length ? Math.round((complete.reduce((a, r) => a + r.percentage, 0) / complete.length) * 100) / 100 : null
    }
  };
});
