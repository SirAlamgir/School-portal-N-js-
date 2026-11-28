import mongoose from 'mongoose';
import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { classAccess } from '@/server/lib/access.js';
import { Student } from '@/server/models/Student.js';
import { Request } from '@/server/models/Request.js';
import { Mark } from '@/server/models/Mark.js';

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

async function load(id, user) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Student not found');
  const student = await Student.findById(id);
  if (!student) throw new HttpError(404, 'Student not found');
  const acc = await classAccess(student.classId, user);
  return { student, acc };
}

// Class incharge / admin: edit student details
export const PUT = route(['admin', 'teacher'], async ({ user, params, body }) => {
  const { student, acc } = await load(params.id, user);
  if (!acc.canManage) throw new HttpError(403, 'Only the class incharge can edit a student');

  const data = pick(body);
  if (!data.name || !data.fatherName) throw new HttpError(400, 'Student name and father name are required');
  if (data.dob && isNaN(data.dob)) throw new HttpError(400, 'Date of birth is not valid');
  if (data.rollNumber && data.rollNumber !== student.rollNumber) {
    const taken = await Student.findOne({ classId: student.classId, rollNumber: data.rollNumber, isActive: true, _id: { $ne: student._id } });
    if (taken) throw new HttpError(400, `Roll number ${data.rollNumber} is already used by ${taken.name}`);
  }
  Object.assign(student, data);
  await student.save();
  return student;
});

export const DELETE = route(['admin', 'teacher'], async ({ user, params }) => {
  const { student, acc } = await load(params.id, user);
  if (!acc.canManage) throw new HttpError(403, 'Only the class incharge can remove a student');
  await Promise.all([Mark.deleteMany({ studentId: student._id }), Request.deleteMany({ studentId: student._id }), student.deleteOne()]);
  return { message: 'Student removed' };
});
