import { route } from '@/server/http.js';
import { Teacher } from '@/server/models/Teacher.js';

// Active teachers (name only) - used by class incharge to pick a subject teacher
export const GET = route(['admin', 'teacher'], async () => Teacher.find({ isActive: true }).select('name email').sort({ name: 1 }));
