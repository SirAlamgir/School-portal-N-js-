'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Check, X, Inbox, Phone, IdCard } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { Button, Card, Badge, Avatar, EmptyState } from '@/components/ui';
import { timeAgo } from '@/lib/utils';

export default function RequestsTab({ requests, reload }) {
  const [busy, setBusy] = useState(null);
  const decide = async (r, decision) => {
    setBusy(r._id + decision);
    try { await api.patch(`/requests/${r._id}/decision`, { decision }); toast.success(decision === 'approve' ? 'Student added to the class' : 'Request rejected'); await reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(null); }
  };

  if (!requests.length) return <Card><EmptyState icon={Inbox} title="No pending requests" text="When a subject teacher adds a student, the request appears here for your approval." /></Card>;

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <AnimatePresence>
        {requests.map((r) => (
          <motion.div key={r._id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40, scale: 0.95 }}>
            <Card className="p-5">
              <div className="flex gap-4">
                <Avatar name={r.studentId.name} size="lg" />
                <div className="flex-1 min-w-0">
                  <div className="text-lg font-extrabold text-ink">{r.studentId.name}</div>
                  <div className="text-sm text-slate-500">s/o {r.studentId.fatherName}</div>
                  <div className="flex gap-2 flex-wrap mt-2">
                    {r.studentId.rollNumber && <Badge tone="brand"><IdCard className="size-3" /> Roll {r.studentId.rollNumber}</Badge>}
                    {r.studentId.contact && <Badge><Phone className="size-3" /> {r.studentId.contact}</Badge>}
                    {r.studentId.gender && <Badge>{r.studentId.gender}</Badge>}
                  </div>
                  <div className="text-xs text-slate-400 mt-3">Requested by <b className="text-slate-600">{r.teacherId?.name}</b> • {timeAgo(r.createdAt)}</div>
                </div>
              </div>
              <div className="flex gap-2.5 mt-4">
                <Button variant="success" className="flex-1" icon={Check} loading={busy === r._id + 'approve'} onClick={() => decide(r, 'approve')}>Approve</Button>
                <Button variant="secondary" className="flex-1 !text-rose-600" icon={X} loading={busy === r._id + 'reject'} onClick={() => decide(r, 'reject')}>Reject</Button>
              </div>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
