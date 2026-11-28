'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ClipboardList, CalendarCheck, Wallet, Clock, Megaphone, Library, ArrowUpRight, Lock, AlertTriangle, GraduationCap, BookOpen, Inbox } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card, Badge, StatCard, Skeleton, stagger, rise, cx } from '@/components/ui';

const services = [
  { key: 'result', title: 'Result Making', desc: 'Enter subject marks, approve students and generate class result cards.', icon: ClipboardList, to: '/teacher/result', grad: 'from-brand-500 via-brand-600 to-violet-700' },
  { key: 'att', title: 'Attendance', desc: 'Daily attendance and monthly reports.', icon: CalendarCheck, grad: 'from-emerald-500 to-teal-600' },
  { key: 'fee', title: 'Fee Management', desc: 'Fee vouchers, dues and receipts.', icon: Wallet, grad: 'from-amber-400 to-orange-500' },
  { key: 'time', title: 'Timetable', desc: 'Class routines and teacher periods.', icon: Clock, grad: 'from-sky-500 to-blue-600' },
  { key: 'notice', title: 'Notice Board', desc: 'Announcements for students and parents.', icon: Megaphone, grad: 'from-rose-500 to-pink-600' },
  { key: 'lib', title: 'Library', desc: 'Books, issue and return tracking.', icon: Library, grad: 'from-fuchsia-500 to-purple-600' }
];

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    api.get('/classes').then((r) => setClasses(r.data));
    api.get('/notifications').then((r) => setAlerts(r.data.alerts));
  }, []);

  const incharge = (classes || []).filter((c) => c.myRole.isIncharge).length;
  const subjects = (classes || []).reduce((a, c) => a + c.myRole.subjectIds.length, 0);
  const pending = (classes || []).reduce((a, c) => a + (c.myRole.isIncharge ? c.pendingRequests : 0), 0);

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-animated text-white p-8 sm:p-10 mb-8">
        <div className="absolute inset-0 dot-grid" />
        <div className="animate-float-b absolute -right-10 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="animate-float-c absolute right-24 bottom-6 size-16 rounded-2xl border border-white/30 bg-white/10 rotate-12 hidden sm:block" />
        <div className="relative max-w-2xl">
          <Badge tone="amber" className="mb-4">Teacher portal</Badge>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Welcome, {user.name.split(' ')[0]}!</h1>
          <p className="text-white/80 mt-2 text-lg">Pick a service below to get started. Result making is ready for you today.</p>
        </div>
      </motion.div>

      {alerts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 flex gap-4 items-start">
          <div className="size-11 rounded-xl bg-amber-200/70 text-amber-800 grid place-items-center shrink-0"><AlertTriangle className="size-5" /></div>
          <div className="flex-1">
            <div className="font-bold text-amber-950">{alerts.length} subject{alerts.length > 1 ? 's' : ''} still have missing marks in your class</div>
            <div className="text-sm text-amber-900/80 mt-0.5">{alerts[0].message}</div>
          </div>
          <Link href={`/teacher/result/${alerts[0].classId}?tab=results`} className="text-sm font-semibold text-amber-900 hover:underline whitespace-nowrap">Review →</Link>
        </motion.div>
      )}

      {classes ? (
        <div className="grid sm:grid-cols-3 gap-5 mb-8">
          <StatCard icon={GraduationCap} label="Classes I am incharge of" value={incharge} tone="brand" />
          <StatCard icon={BookOpen} label="Subjects I teach" value={subjects} tone="sky" delay={0.06} />
          <StatCard icon={Inbox} label="Student requests waiting" value={pending} tone="amber" delay={0.12} />
        </div>
      ) : <div className="grid sm:grid-cols-3 gap-5 mb-8">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div>}

      <h2 className="text-xl font-bold text-ink mb-4">Services</h2>
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {services.map((s) => {
          const live = Boolean(s.to);
          const card = (
            <Card hover={live} className={cx('p-6 h-full relative overflow-hidden', !live && 'opacity-80')}>
              <div className={cx('size-14 rounded-2xl bg-gradient-to-br text-white grid place-items-center shadow-lg mb-5', s.grad)}><s.icon className="size-7" /></div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-ink">{s.title}</h3>
                {!live && <Badge tone="slate"><Lock className="size-3" /> Soon</Badge>}
              </div>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{s.desc}</p>
              {live && (
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-brand-600">{classes ? `${classes.length} class${classes.length === 1 ? '' : 'es'} assigned` : 'Open'}</span>
                  <span className="size-9 rounded-full bg-brand-50 text-brand-600 grid place-items-center group-hover:bg-brand-600 group-hover:text-white transition"><ArrowUpRight className="size-4" /></span>
                </div>
              )}
            </Card>
          );
          return (
            <motion.div variants={rise} key={s.key} className="group">
              {live ? <Link href={s.to} className="block h-full">{card}</Link> : <div className="h-full cursor-not-allowed">{card}</div>}
            </motion.div>
          );
        })}
      </motion.div>
    </>
  );
}
