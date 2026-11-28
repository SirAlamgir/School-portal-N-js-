import mongoose from 'mongoose';
import { route } from '@/server/http.js';
import { HttpError } from '@/server/lib/wrap.js';
import { classAccess } from '@/server/lib/access.js';
import { Request } from '@/server/models/Request.js';
import { Student } from '@/server/models/Student.js';
import { Notification } from '@/server/models/Notification.js';

// Class incharge: approve / reject
export const PATCH = route(['admin', 'teacher'], async ({ user, params, body }) => {
  const { decision } = body;
  if (!['approve', 'reject'].includes(decision)) throw new HttpError(400, 'Decision must be approve or reject');
  if (!mongoose.isValidObjectId(params.id)) throw new HttpError(404, 'Request not found');

  const request = await Request.findById(params.id);
  if (!request) throw new HttpError(404, 'Request not found');
  if (request.status !== 'pending') throw new HttpError(400, `This request was already ${request.status}`);

  const acc = await classAccess(request.classId, user);
  if (!acc.canManage) throw new HttpError(403, 'Only the class incharge can decide this request');

  const student = await Student.findById(request.studentId);
  request.status = decision === 'approve' ? 'approved' : 'rejected';
  request.decidedAt = new Date();
  await request.save();

  if (student) {
    if (decision === 'approve') { student.status = 'approved'; await student.save(); }
    else await student.deleteOne(); // rejected student never enters the class
  }

  await Notification.create({
    recipientId: request.teacherId, type: 'request_result', classId: request.classId,
    message: `Your request to add ${student?.name || 'a student'} to ${acc.cls.name}${acc.cls.section ? ' - ' + acc.cls.section : ''} was ${request.status}.`
  });
  return { message: `Request ${request.status}`, request };
});
