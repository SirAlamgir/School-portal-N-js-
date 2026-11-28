'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, UserCheck, Wifi, UserX, School, GraduationCap, AlertTriangle, ArrowRight, Clock } from 'lucide-react';
import api from '@/lib/api';
import { Card, StatCard, PageHeader, Avatar, Badge, Skeleton, EmptyState, stagger, rise } from '@/components/ui';
import { timeAgo } from '@/lib/utils';
import { classPath } from '@/components/NotificationBell';

export default function AdminDashboard() {
  const [teachers, setTeachers] = useState(null);
  const [classes, setClasses] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const load = () => {
      api.get('/users').then((r) => setTeachers(r.data));
      api.get('/classes').then((r) => setClasses(r.data));
      api.get('/notifications').then((r) => setAlerts(r.data.alerts));
    };
    load();
    const t = setInterval(() => !document.hidden && load(), 30000);
    return () => clearInterval(t);
  }, []);

  if (!teachers) {
    return <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  }

  const active = teachers.filter((t) => t.isActive).length;
  const online = teachers.filter((t) => t.isOnline);
  const students = classes.reduce((a, c) => a + c.studentCount, 0);
  const recent = [...teachers].filter((t) => t.lastLogin).sort((a, b) => new Date(b.lastLogin) - new Date(a.lastLogin)).slice(0, 6);

  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="A live picture of your school at a glance." />

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        <StatCard icon={Users} label="Total teachers" value={teachers.length} tone="brand" delay={0} />
        <StatCard icon={Wifi} label="Online right now" value={online.length} tone="green" delay={0.06} />
        <StatCard icon={UserCheck} label="Active accounts" value={active} tone="sky" delay={0.12} />
        <StatCard icon={UserX} label="Deactivated" value={teachers.length - active} tone="rose" delay={0.18} />
        <StatCard icon={School} label="Classes" value={classes.length} tone="amber" delay={0.24} />
        <StatCard icon={GraduationCap} label="Students enrolled" value={students} tone="slate" delay={0.3} />
      </div>

      <div className="grid xl:grid-cols-3 gap-5 mt-6">
        <Card className="p-6 xl:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-ink flex items-center gap-2"><span className="size-2.5 rounded-full bg-emerald-500 pulse-online" /> Who's online</h2>
            <Badge tone="green">{online.length}</Badge>
          </div>
          {online.length ? (
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
              {online.map((t) => (
                <motion.div variants={rise} key={t._id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50">
                  <Avatar name={t.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-ink truncate">{t.name}</div>
                    <div className="text-xs text-slate-400">Logged in {timeAgo(t.lastLogin)}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : <p className="text-sm text-slate-400 py-6 text-center">No teacher is logged in right now.</p>}
        </Card>

        <Card className="p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-ink flex items-center gap-2"><Clock className="size-5 text-brand-500" /> Recent logins</h2>
            <Link href="/admin/teachers" className="text-sm font-semibold text-brand-600 flex items-center gap-1 hover:gap-2 transition-all">All teachers <ArrowRight className="size-4" /></Link>
          </div>
          {recent.length ? (
            <div className="divide-y divide-slate-100">
              {recent.map((t) => (
                <div key={t._id} className="flex items-center gap-3 py-3">
                  <Avatar name={t.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-ink truncate">{t.name}</div>
                    <div className="text-xs text-slate-400 truncate">{t.email}</div>
                  </div>
                  <div className="text-xs text-slate-500 hidden sm:block">{timeAgo(t.lastLogin)}</div>
                  {!t.isActive ? <Badge tone="red" dot>Deactivated</Badge> : t.isOnline ? <Badge tone="green" dot pulse>Online</Badge> : <Badge tone="slate" dot>Offline</Badge>}
                </div>
              ))}
            </div>
          ) : <EmptyState icon={Users} title="No logins yet" text="Create teacher accounts and share the login details." action={<Link href="/admin/teachers" className="text-brand-600 font-semibold text-sm">Add a teacher →</Link>} />}
        </Card>
      </div>

      {alerts.length > 0 && (
        <Card className="p-6 mt-6">
          <h2 className="font-bold text-lg text-ink flex items-center gap-2 mb-4"><AlertTriangle className="size-5 text-amber-500" /> Marks still missing <Badge tone="amber">{alerts.length}</Badge></h2>
          <div className="grid md:grid-cols-2 gap-3">
            {alerts.slice(0, 6).map((a) => (
              <Link key={a.classId + a.subjectId} href={classPath('admin', a.classId, 'results')} className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950 hover:shadow-md transition">
                {a.message}
              </Link>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
