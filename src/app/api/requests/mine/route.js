import { route } from '@/server/http.js';
import { Request } from '@/server/models/Request.js';

// Teacher: requests I have sent
export const GET = route(['teacher'], async ({ user }) =>
  Request.find({ teacherId: user.id })
    .populate('studentId', 'name fatherName rollNumber').populate('classId', 'name section').sort({ createdAt: -1 }).limit(50));
