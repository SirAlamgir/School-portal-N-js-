import { Student } from '../models/Student.js';
import { Subject } from '../models/Subject.js';
import { Mark } from '../models/Mark.js';

/**
 * A mark may only be a number (0..max) or A / a (absent). Anything else is rejected.
 * Returns the cleaned string ('' = not entered) or throws a string message.
 */
export function cleanMark(value, max, label) {
  if (value === undefined || value === null) return '';
  const v = String(value).trim();
  if (v === '') return '';
  if (/^[aA]$/.test(v)) return 'A';
  if (!/^\d+(\.\d{1,2})?$/.test(v)) throw `${label}: only a number or A is allowed`;
  const n = Number(v);
  if (n > max) throw `${label}: cannot be more than ${max}`;
  return String(n);
}

const num = (v) => (v === 'A' || v === '' || v == null ? 0 : Number(v));

export const gradeOf = (pct) =>
  pct >= 80 ? 'A+' : pct >= 70 ? 'A' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : pct >= 40 ? 'D' : 'F';

const isMissing = (subject, mark) =>
  !mark || mark.theory === '' || (subject.practicalMax > 0 && mark.practical === '');

/** Full result sheet of a class (students x subjects). */
export async function buildClassResults(cls) {
  const [students, subjects, marks] = await Promise.all([
    Student.find({ classId: cls._id, status: 'approved', isActive: true }).sort({ rollNumber: 1, name: 1 }).lean(),
    Subject.find({ classId: cls._id }).populate('teacherId', 'name').sort({ createdAt: 1 }).lean(),
    Mark.find({ classId: cls._id }).lean()
  ]);

  const markMap = new Map(marks.map((m) => [`${m.studentId}:${m.subjectId}`, m]));

  const rows = students.map((st) => {
    let obtained = 0;
    let max = 0;
    let incomplete = false;
    let failed = false;

    const cells = subjects.map((sub) => {
      const m = markMap.get(`${st._id}:${sub._id}`);
      const subMax = sub.theoryMax + sub.practicalMax;
      max += subMax;
      if (isMissing(sub, m)) {
        incomplete = true;
        return { subjectId: sub._id, theory: m?.theory ?? '', practical: m?.practical ?? '', obtained: null, max: subMax, status: 'missing' };
      }
      const got = num(m.theory) + num(m.practical);
      obtained += got;
      const pass = got >= subMax * 0.4;
      if (!pass) failed = true;
      const absent = m.theory === 'A' || m.practical === 'A';
      return { subjectId: sub._id, theory: m.theory, practical: m.practical, obtained: got, max: subMax, status: absent && !pass ? 'absent' : pass ? 'pass' : 'fail' };
    });

    const percentage = !incomplete && max > 0 ? Math.round((obtained / max) * 10000) / 100 : null;
    return {
      student: {
        _id: st._id, name: st.name, fatherName: st.fatherName, rollNumber: st.rollNumber,
        gender: st.gender, dob: st.dob, contact: st.contact, bForm: st.bForm
      },
      cells,
      obtained,
      max,
      percentage,
      grade: percentage === null ? null : gradeOf(percentage),
      result: incomplete ? 'Incomplete' : failed ? 'Fail' : 'Pass',
      rank: null
    };
  });

  // Rank only complete result cards (ties share the same position).
  const ranked = rows.filter((r) => r.percentage !== null).sort((a, b) => b.percentage - a.percentage);
  let lastPct = null;
  let lastRank = 0;
  ranked.forEach((r, i) => {
    if (r.percentage !== lastPct) { lastRank = i + 1; lastPct = r.percentage; }
    r.rank = lastRank;
  });

  const missing = subjects
    .map((sub) => {
      const gaps = students.filter((st) => isMissing(sub, markMap.get(`${st._id}:${sub._id}`)));
      return {
        subjectId: sub._id,
        subjectName: sub.name,
        teacherName: sub.teacherId?.name || null,
        totalStudents: students.length,
        missingCount: gaps.length,
        // names are only listed when 3 or fewer children are pending
        students: gaps.length > 0 && gaps.length <= 3
          ? gaps.map((g) => ({ _id: g._id, name: g.name, fatherName: g.fatherName, rollNumber: g.rollNumber }))
          : null
      };
    })
    .filter((m) => m.missingCount > 0);

  return { subjects, rows, missing };
}
