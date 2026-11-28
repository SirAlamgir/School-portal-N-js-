'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { AlertTriangle, UserPlus, BellOff, CheckCheck } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useNotifications, classPath } from '@/components/NotificationBell';
import { Card, PageHeader, Button, EmptyState, Skeleton, Badge, stagger, rise, cx } from '@/components/ui';
import { timeAgo } from '@/lib/utils';

export default function Notifications() {
  const { user } = useAuth();
  const router = useRouter();
  const nav = (p) => router.push(p);
  const { items, alerts, loading, reload } = useNotifications();

  const readAll = async () => { await api.patch('/notifications/read-all'); reload(); };
  const open = async (n) => {
    if (!n.isRead) { await api.patch(`/notifications/${n._id}/read`); reload(); }
    if (n.classId) nav(classPath(user.role, n.classId, n.type === 'student_request' ? 'requests' : 'students'));
  };

  return (
    <>
      <PageHeader
        title={user.role === 'admin' ? 'Alerts' : 'Notifications'}
        subtitle="Marks that are still missing, student requests and decisions."
        actions={user.role === 'teacher' && items.some((i) => !i.isRead) && <Button variant="secondary" icon={CheckCheck} onClick={readAll}>Mark all read</Button>}
      />

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !alerts.length && !items.length ? (
        <Card><EmptyState icon={BellOff} title="Nothing here" text="When marks go missing or a student request arrives, it will show up here." /></Card>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-8">
          {alerts.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-ink mb-3 flex items-center gap-2">Missing marks <Badge tone="amber">{alerts.length}</Badge></h2>
              <div className="space-y-3">
                {alerts.map((a) => (
                  <motion.button variants={rise} key={a.classId + a.subjectId} onClick={() => nav(classPath(user.role, a.classId, 'results'))}
                    className="w-full text-left flex gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 hover:shadow-lg hover:shadow-amber-200/50 hover:-translate-y-0.5 transition cursor-pointer">
                    <div className="size-11 rounded-xl bg-amber-200/70 text-amber-800 grid place-items-center shrink-0"><AlertTriangle className="size-5" /></div>
                    <div>
                      <div className="font-semibold text-amber-950">{a.message}</div>
                      <div className="text-xs text-amber-800/70 mt-1">{a.className} • {a.subjectName}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>
          )}
          {items.length > 0 && (
            <section>
              <h2 className="text-lg font-bold text-ink mb-3">Activity</h2>
              <div className="space-y-3">
                {items.map((n) => (
                  <motion.button variants={rise} key={n._id} onClick={() => open(n)}
                    className={cx('w-full text-left flex gap-4 p-4 rounded-2xl border bg-white hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer', n.isRead ? 'border-slate-200' : 'border-brand-300 ring-2 ring-brand-100')}>
                    <div className="size-11 rounded-xl bg-brand-100 text-brand-700 grid place-items-center shrink-0"><UserPlus className="size-5" /></div>
                    <div className="flex-1">
                      <div className="font-semibold text-ink">{n.message}</div>
                      <div className="text-xs text-slate-400 mt-1">{timeAgo(n.createdAt)}</div>
                    </div>
                    {!n.isRead && <Badge tone="brand">New</Badge>}
                  </motion.button>
                ))}
              </div>
            </section>
          )}
        </motion.div>
      )}
    </>
  );
}
