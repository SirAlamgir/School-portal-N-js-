'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Save, BookOpen, CheckCircle2, CircleDashed, Keyboard, Undo2 } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { Button, Card, Badge, EmptyState, ConfirmDialog, cx } from '@/components/ui';
import MarkInput from '@/components/class/MarkInput';

const overMax = (v, max) => v !== '' && v !== 'A' && Number(v) > max;

export default function MarksTab({ cls, students, marks, subjects, reload }) {
  const [subjectId, setSubjectId] = useState(subjects[0]?._id || '');
  const [wantSubject, setWantSubject] = useState(null);
  const [vals, setVals] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!subjects.find((s) => s._id === subjectId)) setSubjectId(subjects[0]?._id || ''); }, [subjects, subjectId]);
  const subject = subjects.find((s) => s._id === subjectId);

  const base = useMemo(() => {
    const map = Object.fromEntries(marks.filter((m) => String(m.subjectId) === String(subjectId)).map((m) => [String(m.studentId), m]));
    return Object.fromEntries(students.map((s) => [s._id, { theory: map[s._id]?.theory || '', practical: map[s._id]?.practical || '' }]));
  }, [marks, students, subjectId]);

  useEffect(() => { setVals(base); }, [base]);

  const dirty = students.some((s) => vals[s._id] && (vals[s._id].theory !== base[s._id].theory || vals[s._id].practical !== base[s._id].practical));
  const isDone = (v) => v && v.theory !== '' && (!subject?.practicalMax || v.practical !== '');
  const entered = students.filter((s) => isDone(vals[s._id])).length;
  const pct = students.length ? Math.round((entered / students.length) * 100) : 0;
  const errors = subject ? students.filter((s) => vals[s._id] && (overMax(vals[s._id].theory, subject.theoryMax) || (subject.practicalMax > 0 && overMax(vals[s._id].practical, subject.practicalMax)))).length : 0;

  const setVal = (id, k, v) => setVals((p) => ({ ...p, [id]: { ...p[id], [k]: v } }));
  const focus = (cell) => document.querySelector(`[data-cell="${cell}"]`)?.focus();

  const switchTo = (id) => { if (id === subjectId) return; if (dirty) setWantSubject(id); else setSubjectId(id); };

  const save = async () => {
    if (errors) return toast.error('Fix the marks highlighted in red first');
    setBusy(true);
    try {
      await api.put('/marks/bulk', { classId: cls._id, subjectId, entries: students.map((s) => ({ studentId: s._id, ...vals[s._id] })) });
      toast.success(`${subject.name} marks saved`);
      await reload();
    } catch (e) { toast.error(e.response?.data?.errors?.[0]?.message || errMsg(e)); } finally { setBusy(false); }
  };

  if (!subjects.length) return <Card><EmptyState icon={BookOpen} title="No subject to enter marks for" text="Marks entry opens once a subject is assigned to you in this class." /></Card>;
  if (!students.length) return <Card><EmptyState icon={BookOpen} title="No students in this class yet" text="Add students first, then come back to enter marks." /></Card>;

  return (
    <div className="space-y-5">
      <div className="flex gap-2 flex-wrap">
        {subjects.map((s) => (
          <button key={s._id} onClick={() => switchTo(s._id)} className={cx('px-4 h-11 rounded-xl font-semibold text-sm transition cursor-pointer border', s._id === subjectId ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white border-transparent shadow-lg shadow-brand-600/25' : 'bg-white border-slate-200 text-slate-700 hover:border-brand-300')}>
            {s.name}
          </button>
        ))}
      </div>

      <Card className="p-5 flex flex-col md:flex-row md:items-center gap-5 justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="font-bold text-ink">{subject?.name} <span className="text-slate-400 font-medium text-sm">• Theory {subject?.theoryMax}{subject?.practicalMax > 0 ? ` • Practical ${subject.practicalMax}` : ''}</span></div>
            <span className="text-sm font-bold text-brand-600">{entered}/{students.length}</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden"><motion.div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-emerald-400" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} /></div>
        </div>
        <div className="flex gap-2.5 items-center">
          {dirty && <Button variant="ghost" icon={Undo2} onClick={() => setVals(base)}>Discard</Button>}
          <Button icon={Save} loading={busy} disabled={!dirty} onClick={save}>{dirty ? 'Save marks' : 'Saved'}</Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/70 border-b border-slate-100">
              <th className="px-5 py-3.5 font-semibold w-16 hidden sm:table-cell">Roll</th><th className="px-3 py-3.5 font-semibold">Student</th>
              <th className="px-3 py-3.5 font-semibold">Theory</th>{subject?.practicalMax > 0 && <th className="px-3 py-3.5 font-semibold">Practical</th>}
              <th className="px-3 py-3.5 font-semibold text-right pr-5 hidden sm:table-cell">Status</th>
            </tr></thead>
            <tbody>
              {students.map((s, i) => {
                const v = vals[s._id] || { theory: '', practical: '' };
                const done = isDone(v);
                return (
                  <tr key={s._id} className={cx('border-b border-slate-100 last:border-0 transition', done ? '' : 'bg-amber-50/30')}>
                    <td className="px-5 py-2.5 font-bold text-brand-600 hidden sm:table-cell">{s.rollNumber || i + 1}</td>
                    <td className="px-3 py-2.5"><div className="font-bold text-ink">{s.name}</div><div className="text-xs text-slate-400"><span className="sm:hidden text-brand-600 font-bold">#{s.rollNumber || i + 1} · </span>s/o {s.fatherName}</div></td>
                    <td className="px-3 py-2.5"><MarkInput value={v.theory} max={subject.theoryMax} cell={`theory-${i}`} onChange={(x) => setVal(s._id, 'theory', x)} onEnter={() => (subject.practicalMax > 0 ? focus(`practical-${i}`) : focus(`theory-${i + 1}`))} /></td>
                    {subject.practicalMax > 0 && <td className="px-3 py-2.5"><MarkInput value={v.practical} max={subject.practicalMax} cell={`practical-${i}`} onChange={(x) => setVal(s._id, 'practical', x)} onEnter={() => focus(`theory-${i + 1}`)} /></td>}
                    <td className="px-3 py-2.5 text-right pr-5 hidden sm:table-cell">{done ? <Badge tone="green"><CheckCircle2 className="size-3" /> Entered</Badge> : <Badge tone="amber"><CircleDashed className="size-3" /> Pending</Badge>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2"><Keyboard className="size-3.5" /> Type a number, or <b>A</b> for absent. Press Enter to jump to the next box.</div>
      </Card>

      {dirty && (
        <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="md:hidden fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30">
          <Button icon={Save} loading={busy} onClick={save} className="w-full !h-12 shadow-2xl shadow-brand-600/40">Save {subject?.name} marks</Button>
        </motion.div>
      )}

      <ConfirmDialog open={Boolean(wantSubject)} onClose={() => setWantSubject(null)} onConfirm={() => { setSubjectId(wantSubject); setWantSubject(null); }} tone="warn" confirmText="Discard & switch"
        title="Unsaved marks" message="You changed some marks in this subject but have not saved them. Switch anyway and lose those changes?" />
    </div>
  );
}
