'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, AlertTriangle, UserPlus, CheckCheck, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { timeAgo } from '@/lib/utils';
import { cx } from '@/components/ui';

export const classPath = (role, id, tab) => `${role === 'admin' ? '/admin/classes' : '/teacher/result'}/${id}${tab ? `?tab=${tab}` : ''}`;

// One shared poller for the bell, the bottom bar badge and the notifications page.
const NotifCtx = createContext({ items: [], alerts: [], unread: 0, loading: true, reload: () => {} });
export const useNotifications = () => useContext(NotifCtx);

export function NotificationsProvider({ children }) {
  const [data, setData] = useState({ items: [], alerts: [], unread: 0 });
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => api.get('/notifications').then((r) => setData(r.data)).catch(() => {}).finally(() => setLoading(false)), []);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 45000);
    const onVis = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, [load]);

  return <NotifCtx.Provider value={{ ...data, loading, reload: load }}>{children}</NotifCtx.Provider>;
}

export default function NotificationBell() {
  const { user } = useAuth();
  const router = useRouter();
  const { items, alerts, unread, reload } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, []);

  const go = (path) => { setOpen(false); router.push(path); };
  const readAll = async () => { await api.patch('/notifications/read-all'); reload(); };
  const openItem = async (n) => {
    if (!n.isRead) { api.patch(`/notifications/${n._id}/read`).then(reload); }
    if (n.classId) go(classPath(user.role, n.classId, n.type === 'student_request' ? 'requests' : 'students'));
  };

  return (
    <div className="relative no-print" ref={ref}>
      <button onClick={() => setOpen(!open)} className="relative size-11 rounded-2xl bg-white border border-slate-200 grid place-items-center hover:border-brand-300 hover:bg-brand-50 active:scale-95 transition cursor-pointer" aria-label="Notifications">
        <Bell className={cx('size-5 text-slate-600', unread > 0 && 'animate-ring text-brand-600')} />
        {unread > 0 && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold grid place-items-center ring-2 ring-white">
            {unread > 99 ? '99+' : unread}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.97 }} transition={{ duration: 0.16 }}
            className="fixed sm:absolute inset-x-3 sm:inset-x-auto top-[4.5rem] sm:top-auto sm:right-0 sm:mt-3 sm:w-[22rem] bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden origin-top-right z-50">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <div className="font-bold text-ink">Notifications</div>
              {user.role === 'teacher' && items.some((i) => !i.isRead) && (
                <button onClick={readAll} className="text-xs font-semibold text-brand-600 flex items-center gap-1 cursor-pointer p-1"><CheckCheck className="size-3.5" /> Mark all read</button>
              )}
            </div>
            <div className="max-h-[60vh] sm:max-h-96 overflow-y-auto divide-y divide-slate-100">
              {alerts.map((a) => (
                <button key={a.classId + a.subjectId} onClick={() => go(classPath(user.role, a.classId, 'results'))} className="w-full text-left px-4 py-3 flex gap-3 hover:bg-amber-50/60 active:bg-amber-50 transition cursor-pointer">
                  <div className="size-9 rounded-xl bg-amber-100 text-amber-700 grid place-items-center shrink-0"><AlertTriangle className="size-4" /></div>
                  <div className="text-[13px] text-slate-700 leading-snug">{a.message}</div>
                </button>
              ))}
              {items.map((n) => (
                <button key={n._id} onClick={() => openItem(n)} className={cx('w-full text-left px-4 py-3 flex gap-3 hover:bg-brand-50/60 active:bg-brand-50 transition cursor-pointer', !n.isRead && 'bg-brand-50/40')}>
                  <div className="size-9 rounded-xl bg-brand-100 text-brand-700 grid place-items-center shrink-0"><UserPlus className="size-4" /></div>
                  <div className="min-w-0">
                    <div className="text-[13px] text-slate-700 leading-snug">{n.message}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{timeAgo(n.createdAt)}</div>
                  </div>
                  {!n.isRead && <span className="ml-auto size-2 rounded-full bg-brand-500 mt-2 shrink-0" />}
                </button>
              ))}
              {!alerts.length && !items.length && <div className="py-10 text-center text-sm text-slate-400">You're all caught up 🎉</div>}
            </div>
            <button onClick={() => go('/notifications')} className="w-full py-3 text-sm font-semibold text-brand-600 hover:bg-brand-50 flex items-center justify-center gap-1 border-t border-slate-100 cursor-pointer">
              View all <ChevronRight className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
