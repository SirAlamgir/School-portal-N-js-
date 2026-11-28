import { route, json } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { requireView } from '@/server/lib/access.js';
import { Student } from '@/server/models/Student.js';
import { Request } from '@/server/models/Request.js';
import { Notification } from '@/server/models/Notification.js';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pick = (b) => ({
  name: String(b.name || '').trim(),
  fatherName: String(b.fatherName || '').trim(),
  rollNumber: String(b.rollNumber || '').trim(),
  gender: ['Male', 'Female', 'Other'].includes(b.gender) ? b.gender : '',
  dob: b.dob ? new Date(b.dob) : null,
  bForm: String(b.bForm || '').trim(),
  fatherCnic: String(b.fatherCnic || '').trim(),
  contact: String(b.contact || '').trim(),
  address: String(b.address || '').trim()
});

/**
 * Add a student.
 *  - class incharge / admin : student is added straight away
 *  - subject teacher        : student is saved as pending and a request goes to the class incharge
 * Same name + father name needs confirmation ({ force: true }).
 */
export const POST = route(['admin', 'teacher'], async ({ user, body }) => {
  const { classId, force } = body;
  const data = pick(body);
  if (!data.name || !data.fatherName || !classId) throw new HttpError(400, 'Student name, father name and class are required');
  if (data.dob && isNaN(data.dob)) throw new HttpError(400, 'Date of birth is not valid');

  const acc = await requireView(classId, user);

  if (data.rollNumber) {
    const rollTaken = await Student.findOne({ classId, rollNumber: data.rollNumber, isActive: true });
    if (rollTaken) throw new HttpError(400, `Roll number ${data.rollNumber} is already used by ${rollTaken.name}`);
  }

  const same = await Student.find({
    classId, isActive: true,
    name: new RegExp(`^${esc(data.name)}$`, 'i'),
    fatherName: new RegExp(`^${esc(data.fatherName)}$`, 'i')
  }).select('name fatherName rollNumber');
  if (same.length && !force) {
    throw new HttpError(409, 'A student with the same name and father name already exists in this class', { code: 'DUPLICATE', matches: same });
  }

  if (acc.canManage) {
    const student = await Student.create({ ...data, classId, status: 'approved', createdBy: user.role === 'teacher' ? user.id : null });
    return json({ student, pending: false }, 201);
  }

  if (!acc.cls.classTeacher) throw new HttpError(400, 'This class has no incharge yet. Ask the admin to assign one.');
  const student = await Student.create({ ...data, classId, status: 'pending', createdBy: user.id });
  const request = await Request.create({ studentId: student._id, classId, teacherId: user.id });
  await Notification.create({
    recipientId: acc.cls.classTeacher, type: 'student_request', classId,
    message: `A teacher wants to add ${student.name} (s/o ${student.fatherName}) to ${acc.cls.name}${acc.cls.section ? ' - ' + acc.cls.section : ''}. Please review the request.`
  });
  return json({ student, request, pending: true }, 201);
});

// Admin: every student in the school
export const GET = route(['admin'], async () =>
  Student.find({ status: 'approved', isActive: true }).populate('classId', 'name section').sort({ name: 1 }));
