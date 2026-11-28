'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, BookOpen, Crown, ArrowRight, School, Inbox } from 'lucide-react';
import api from '@/lib/api';
import { Card, Badge, PageHeader, EmptyState, Skeleton, stagger, rise } from '@/components/ui';
import { classLabel } from '@/lib/utils';

export default function ResultClasses() {
  const [list, setList] = useState(null);
  useEffect(() => { api.get('/classes').then((r) => setList(r.data)); }, []);

  return (
    <>
      <PageHeader title="Result making" subtitle="Your classes. Open one to see students, enter marks or (as incharge) publish results." />
      {!list ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-56" />)}</div>
      ) : !list.length ? (
        <Card><EmptyState icon={School} title="No class assigned yet" text="Once the admin makes you a class incharge or assigns you a subject, the class will appear here." /></Card>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {list.map((c) => {
            const mine = c.subjects.filter((s) => c.myRole.subjectIds.includes(String(s._id)));
            return (
              <motion.div variants={rise} key={c._id}>
                <Link href={`/teacher/result/${c._id}`} className="block group h-full">
                  <Card hover className="p-6 h-full flex flex-col relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 size-36 rounded-full bg-gradient-to-br from-brand-100 to-fuchsia-100 group-hover:scale-150 transition duration-500" />
                    <div className="relative flex items-start justify-between">
                      <div>
                        <div className="text-3xl font-extrabold font-display text-ink">{classLabel(c)}</div>
                        <div className="text-xs text-slate-400 font-medium mt-0.5">Session {c.session}</div>
                      </div>
                      {c.myRole.isIncharge && <Badge tone="amber"><Crown className="size-3" /> Incharge</Badge>}
                    </div>

                    <div className="relative mt-5 flex gap-2 flex-wrap">
                      <Badge tone="brand"><Users className="size-3" /> {c.studentCount} students</Badge>
                      {c.myRole.isIncharge && c.pendingRequests > 0 && <Badge tone="red"><Inbox className="size-3" /> {c.pendingRequests} request{c.pendingRequests > 1 ? 's' : ''}</Badge>}
                    </div>

                    <div className="relative mt-5 text-sm">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2 flex items-center gap-1.5"><BookOpen className="size-3.5" /> {c.myRole.isIncharge ? 'Subjects in class' : 'My subjects'}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {(c.myRole.isIncharge ? c.subjects : mine).map((s) => <Badge key={s._id} tone={c.myRole.subjectIds.includes(String(s._id)) ? 'brand' : 'slate'}>{s.name}</Badge>)}
                        {c.myRole.isIncharge && !c.subjects.length && <span className="text-slate-400 text-xs">No subjects yet — add them inside</span>}
                      </div>
                    </div>

                    <div className="relative mt-auto pt-6 flex items-center justify-between text-brand-600 font-semibold text-sm">
                      Open class <ArrowRight className="size-4 group-hover:translate-x-1.5 transition" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </>
  );
}
