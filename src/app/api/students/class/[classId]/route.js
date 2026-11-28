import { route } from '@/server/http.js';
import { requireView } from '@/server/lib/access.js';
import { Student } from '@/server/models/Student.js';

// Approved students of a class
export const GET = route(['admin', 'teacher'], async ({ user, params }) => {
  await requireView(params.classId, user);
  const students = await Student.find({ classId: params.classId, status: 'approved', isActive: true });
  // natural roll-number order (2 before 10)
  students.sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true }) || a.name.localeCompare(b.name));
  return students;
});
