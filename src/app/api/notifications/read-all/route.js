import { route } from '@/server/http.js';
import { Notification } from '@/server/models/Notification.js';

export const PATCH = route(['teacher'], async ({ user }) => {
  await Notification.updateMany({ recipientId: user.id, isRead: false }, { isRead: true });
  return { message: 'All marked as read' };
});
