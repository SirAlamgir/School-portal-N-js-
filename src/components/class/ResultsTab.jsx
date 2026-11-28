'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Trophy, Users, CheckCircle2, XCircle, Hourglass, Percent, Search, Printer, FileText, PartyPopper } from 'lucide-react';
import api from '@/lib/api';
import { Button, Card, Badge, Modal, Input, StatCard, Skeleton, EmptyState, Avatar, cx } from '@/components/ui';
import ReportCard from '@/components/class/ReportCard';
import { classLabel } from '@/lib/utils';

const tone = { Pass: 'green', Fail: 'red', Incomplete: 'amber' };

function Sheet({ data, onOpen, compact }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/70 border-b border-slate-100">
          <th className="px-4 py-3.5 font-semibold">Roll</th>
          <th className="px-3 py-3.5 font-semibold">Student</th>
          {data.subjects.map((s) => <th key={s._id} className="px-3 py-3.5 font-semibold text-center whitespace-nowrap">{s.name}<div className="text-[10px] normal-case tracking-normal text-slate-300">/{s.theoryMax + s.practicalMax}</div></th>)}
          <th className="px-3 py-3.5 font-semibold text-center">Total</th>
          <th className="px-3 py-3.5 font-semibold text-center">%</th>
          <th className="px-3 py-3.5 font-semibold text-center">Grade</th>
          <th className="px-3 py-3.5 font-semibold text-center">Pos.</th>
          <th className="px-3 py-3.5 font-semibold text-center">Result</th>
        </tr>
      </thead>
      <tbody>
        {data.rows.map((r) => (
          <tr key={r.student._id} onClick={() => onOpen?.(r)} className={cx('border-b border-slate-100 last:border-0 transition', onOpen && 'hover:bg-brand-50/40 cursor-pointer')}>
            <td className="px-4 py-3 font-bold text-brand-600">{r.student.rollNumber || '–'}</td>
            <td className="px-3 py-3"><div className="font-bold text-ink whitespace-nowrap">{r.student.name}</div><div className="text-xs text-slate-400 whitespace-nowrap">s/o {r.student.fatherName}</div></td>
            {r.cells.map((c) => (
              <td key={c.subjectId} className="px-3 py-3 text-center">
                {c.status === 'missing' ? <span className="text-amber-500 font-bold">?</span>
                  : <span className={cx('font-semibold', c.status === 'fail' || c.status === 'absent' ? 'text-rose-600' : 'text-slate-700')}>{c.status === 'absent' ? <>{c.obtained}<sup className="text-amber-600"> A</sup></> : c.obtained}</span>}
              </td>
            ))}
            <td className="px-3 py-3 text-center font-bold">{r.obtained}<span className="text-slate-300 font-medium">/{r.max}</span></td>
            <td className="px-3 py-3 text-center font-semibold">{r.percentage === null ? '–' : `${r.percentage}%`}</td>
            <td className="px-3 py-3 text-center font-extrabold text-brand-700">{r.grade || '–'}</td>
            <td className="px-3 py-3 text-center">{r.rank ? <span className={cx('inline-grid place-items-center size-7 rounded-full text-xs font-bold', r.rank === 1 ? 'bg-amber-300 text-amber-900' : r.rank === 2 ? 'bg-slate-300 text-slate-800' : r.rank === 3 ? 'bg-orange-300 text-orange-900' : 'bg-slate-100 text-slate-600')}>{r.rank}</span> : '–'}</td>
            <td className="px-3 py-3 text-center"><Badge tone={tone[r.result]}>{r.result}</Badge></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ResultsTab({ cls, refreshKey }) {
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [card, setCard] = useState(null);
  const [sheet, setSheet] = useState(false);

  useEffect(() => { api.get(`/results/class/${cls._id}`).then((r) => setData(r.data)); }, [cls._id, refreshKey]);

  const rows = useMemo(() => (data?.rows || []).filter((r) => !q || `${r.student.name} ${r.student.fatherName} ${r.student.rollNumber}`.toLowerCase().includes(q.toLowerCase())), [data, q]);

  if (!data) return <div className="space-y-4"><div className="grid sm:grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div><Skeleton className="h-64" /></div>;
  if (!data.subjects.length || !data.rows.length) return <Card><EmptyState icon={FileText} title="Result not ready" text={!data.subjects.length ? 'Add subjects to this class first.' : 'Add students to this class first.'} /></Card>;

  const sm = data.summary;
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Students" value={sm.students} tone="brand" />
        <StatCard icon={CheckCircle2} label="Passed" value={sm.passed} tone="green" delay={0.05} />
        <StatCard icon={XCircle} label="Failed" value={sm.failed} tone="rose" delay={0.1} />
        <StatCard icon={Hourglass} label="Result pending" value={sm.incomplete} tone="amber" delay={0.15} note={sm.average !== null ? `Class average ${sm.average}%` : undefined} />
      </div>

      {data.missing.length > 0 ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2.5 font-bold text-amber-950 mb-3"><AlertTriangle className="size-5 text-amber-600" /> Marks missing in {data.missing.length} subject{data.missing.length > 1 ? 's' : ''}</div>
          <div className="grid md:grid-cols-2 gap-3">
            {data.missing.map((m) => (
              <div key={m.subjectId} className="bg-white/80 rounded-xl border border-amber-200 p-4 text-sm">
                <div className="flex justify-between gap-2 items-start">
                  <div className="font-bold text-ink">{m.subjectName}</div>
                  <Badge tone="amber">{m.missingCount} of {m.totalStudents}</Badge>
                </div>
                <div className="text-slate-600 mt-1.5">
                  <b>{m.teacherName || 'No teacher assigned'}</b> has not entered marks of {m.students ? '' : `${m.missingCount} students.`}
                </div>
                {m.students && <ul className="mt-2 space-y-1">{m.students.map((s) => <li key={s._id} className="flex items-center gap-2 text-slate-700"><Avatar name={s.name} size="sm" className="!size-6 !text-[10px] !rounded-lg" /> <b>{s.name}</b> <span className="text-slate-400">s/o {s.fatherName}</span></li>)}</ul>}
              </div>
            ))}
          </div>
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-emerald-900 font-semibold"><PartyPopper className="size-5" /> All subject marks are in. The class result is complete!</div>
      )}

      <div className="flex gap-3 justify-between flex-wrap">
        <div className="w-full sm:w-80"><Input icon={Search} placeholder="Search student" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Button variant="secondary" icon={Printer} onClick={() => setSheet(true)}>Print result sheet</Button>
      </div>

      <Card className="overflow-hidden"><div className="overflow-x-auto"><Sheet data={{ ...data, rows }} onOpen={setCard} /></div>
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2"><Trophy className="size-3.5" /> Click a student to open the printable result card. Pass mark is 40% in every subject.</div>
      </Card>

      {card && <ReportCard cls={cls} subjects={data.subjects} row={card} onClose={() => setCard(null)} />}
      <Modal open={sheet} onClose={() => setSheet(false)} size="xl" title="Class result sheet" subtitle={`${classLabel(cls)} • Session ${cls.session}`}
        footer={<><Button variant="secondary" onClick={() => setSheet(false)}>Close</Button><Button icon={Printer} onClick={() => window.print()}>Print</Button></>}>
        <div className="hidden print:block text-center mb-4"><div className="text-xl font-extrabold uppercase">Result sheet — Class {classLabel(cls)} ({cls.session})</div></div>
        <div className="overflow-x-auto"><Sheet data={data} compact /></div>
      </Modal>
    </div>
  );
}
