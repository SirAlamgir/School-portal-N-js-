import { route } from '@/server/http.js';
import { Notification } from '@/server/models/Notification.js';

export const PATCH = route(['teacher'], async ({ user, params }) => {
  await Notification.updateOne({ _id: params.id, recipientId: user.id }, { isRead: true });
  return { message: 'Marked as read' };
});
