import mongoose from 'mongoose';
import { Class } from '../models/Class.js';
import { Subject } from '../models/Subject.js';
import { HttpError } from './wrap.js';

/**
 * Resolves what the logged-in user may do inside one class.
 *  - admin          : everything
 *  - class incharge : manage class, subjects, students, requests, results
 *  - subject teacher: view students, request new students, enter marks of own subjects
 */
export async function classAccess(classId, user) {
  if (!mongoose.isValidObjectId(classId)) throw new HttpError(404, 'Class not found');
  const cls = await Class.findById(classId);
  if (!cls) throw new HttpError(404, 'Class not found');

  const isAdmin = user.role === 'admin';
  const isIncharge = !isAdmin && String(cls.classTeacher) === String(user.id);
  const mySubjects = isAdmin
    ? []
    : await Subject.find({ classId: cls._id, teacherId: user.id }).select('_id');
  const subjectIds = mySubjects.map((s) => String(s._id));

  return {
    cls,
    isAdmin,
    isIncharge,
    subjectIds,
    canView: isAdmin || isIncharge || subjectIds.length > 0,
    canManage: isAdmin || isIncharge
  };
}

export async function requireView(classId, user) {
  const acc = await classAccess(classId, user);
  if (!acc.canView) throw new HttpError(403, 'You are not assigned to this class');
  return acc;
}

export async function requireManage(classId, user) {
  const acc = await classAccess(classId, user);
  if (!acc.canManage) throw new HttpError(403, 'Only the class incharge can do this');
  return acc;
}
