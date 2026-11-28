'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Search, UserPlus, Users, Phone, MapPin, Cake, IdCard, Pencil, Trash2, Save, Clock3, XCircle, Info } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { Button, Card, Badge, Modal, ConfirmDialog, Field, Input, Select, Textarea, Avatar, EmptyState, IconButton, cx } from '@/components/ui';
import MarkInput from '@/components/class/MarkInput';
import { fmtDate } from '@/lib/utils';

/* ---------- add / edit form ---------- */
function StudentForm({ cls, student, canManage, onClose, onSaved }) {
  const editing = Boolean(student);
  const [f, setF] = useState({
    name: student?.name || '', fatherName: student?.fatherName || '', rollNumber: student?.rollNumber || '', gender: student?.gender || '',
    dob: student?.dob ? student.dob.slice(0, 10) : '', bForm: student?.bForm || '', fatherCnic: student?.fatherCnic || '', contact: student?.contact || '', address: student?.address || ''
  });
  const [busy, setBusy] = useState(false);
  const [dupes, setDupes] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (force = false) => {
    setBusy(true);
    try {
      if (editing) { await api.put(`/students/${student._id}`, f); toast.success('Student updated'); }
      else {
        const { data } = await api.post('/students', { ...f, classId: cls._id, force });
        toast.success(data.pending ? 'Request sent to the class incharge for approval' : 'Student added');
      }
      onSaved();
    } catch (err) {
      if (err.response?.status === 409 && err.response.data.code === 'DUPLICATE') setDupes(err.response.data.matches);
      else toast.error(errMsg(err));
    } finally { setBusy(false); }
  };

  return (
    <>
      <Modal open onClose={onClose} size="lg" title={editing ? 'Edit student' : 'Add student'} subtitle={`${cls.name}${cls.section ? ' - ' + cls.section : ''}`}
        footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} icon={editing ? Save : UserPlus} onClick={() => save(false)}>{editing ? 'Save changes' : canManage ? 'Add student' : 'Send request'}</Button></>}>
        {!editing && !canManage && (
          <div className="flex gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900 mb-5">
            <Info className="size-4 mt-0.5 shrink-0" />
            <div>The student will join the class only after <b>{cls.classTeacher?.name || 'the class incharge'}</b> approves your request.</div>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); save(false); }} className="grid sm:grid-cols-2 gap-4">
          <Field label="Student name" required><Input required value={f.name} onChange={set('name')} placeholder="Full name" autoFocus /></Field>
          <Field label="Father name" required hint="Needed to tell apart students with the same name"><Input required value={f.fatherName} onChange={set('fatherName')} placeholder="Father's full name" /></Field>
          <Field label="Roll number"><Input value={f.rollNumber} onChange={set('rollNumber')} placeholder="e.g. 12" /></Field>
          <Field label="Gender">
            <Select value={f.gender} onChange={set('gender')}><option value="">Select…</option><option>Male</option><option>Female</option><option>Other</option></Select>
          </Field>
          <Field label="Date of birth"><Input type="date" value={f.dob} onChange={set('dob')} max={new Date().toISOString().slice(0, 10)} /></Field>
          <Field label="B-Form / CNIC of student"><Input value={f.bForm} onChange={set('bForm')} placeholder="xxxxx-xxxxxxx-x" /></Field>
          <Field label="Father CNIC"><Input value={f.fatherCnic} onChange={set('fatherCnic')} placeholder="xxxxx-xxxxxxx-x" /></Field>
          <Field label="Parent / guardian phone"><Input value={f.contact} onChange={set('contact')} placeholder="03xx xxxxxxx" /></Field>
          <Field label="Address" className="sm:col-span-2"><Textarea rows={2} value={f.address} onChange={set('address')} placeholder="Home address" /></Field>
          <button type="submit" className="hidden" />
        </form>
      </Modal>
      <ConfirmDialog open={Boolean(dupes)} onClose={() => setDupes(null)} onConfirm={() => { setDupes(null); save(true); }} tone="warn" confirmText="Yes, add anyway"
        title="Same name & father name found"
        message={<>
          <p>A student with exactly this name and father name is already in this class:</p>
          <ul className="my-2 space-y-1">{dupes?.map((d) => <li key={d._id} className="font-semibold text-slate-700">• {d.name} s/o {d.fatherName}{d.rollNumber ? ` (Roll ${d.rollNumber})` : ''}</li>)}</ul>
          <p>If this is a different child, add anyway. Check the roll number or date of birth to tell them apart.</p>
        </>} />
    </>
  );
}

/* ---------- student detail + marks ---------- */
function StudentModal({ student, cls, marks, editableSubjects, canManage, onClose, onChanged, onEdit, onDelete }) {
  const mine = useMemo(() => Object.fromEntries(marks.filter((m) => String(m.studentId) === String(student._id)).map((m) => [String(m.subjectId), m])), [marks, student]);
  const [vals, setVals] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const v = {};
    editableSubjects.forEach((s) => { v[s._id] = { theory: mine[s._id]?.theory || '', practical: mine[s._id]?.practical || '' }; });
    setVals(v);
  }, [mine, editableSubjects]);

  const setVal = (sid, k, v) => setVals((p) => ({ ...p, [sid]: { ...p[sid], [k]: v } }));

  const save = async () => {
    for (const s of editableSubjects) {
      const v = vals[s._id];
      if ((v.theory !== '' && v.theory !== 'A' && Number(v.theory) > s.theoryMax) || (s.practicalMax > 0 && v.practical !== '' && v.practical !== 'A' && Number(v.practical) > s.practicalMax)) {
        return toast.error(`${s.name}: marks are more than the total`);
      }
    }
    setBusy(true);
    try {
      await Promise.all(editableSubjects.map((s) => api.put('/marks/bulk', { classId: cls._id, subjectId: s._id, entries: [{ studentId: student._id, theory: vals[s._id].theory, practical: vals[s._id].practical }] })));
      toast.success('Marks saved');
      onChanged();
    } catch (e) { toast.error(e.response?.data?.errors?.[0]?.message || errMsg(e)); } finally { setBusy(false); }
  };

  const info = [[IdCard, 'Roll no', student.rollNumber || '-'], [Cake, 'Date of birth', fmtDate(student.dob)], [Phone, 'Contact', student.contact || '-'], [MapPin, 'Address', student.address || '-']];

  return (
    <Modal open onClose={onClose} size="lg" title="Student profile"
      footer={<>
        {canManage && <><Button variant="secondary" icon={Pencil} onClick={onEdit}>Edit</Button><Button variant="secondary" icon={Trash2} className="!text-rose-600" onClick={onDelete}>Remove</Button></>}
        {editableSubjects.length > 0 && <Button icon={Save} loading={busy} onClick={save}>Save marks</Button>}
      </>}>
      <div className="flex items-center gap-4 mb-5">
        <Avatar name={student.name} size="lg" />
        <div>
          <div className="text-2xl font-extrabold text-ink">{student.name}</div>
          <div className="text-slate-500">s/o {student.fatherName} {student.gender && <Badge className="ml-2">{student.gender}</Badge>}</div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        {info.map(([I, l, v]) => (
          <div key={l} className="flex gap-3 items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
            <I className="size-4 text-brand-500 shrink-0" />
            <div className="min-w-0"><div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{l}</div><div className="text-sm font-semibold text-ink truncate">{v}</div></div>
          </div>
        ))}
      </div>

      <h3 className="font-bold text-ink mb-3">{canManage ? 'Marks' : 'My subject marks'}</h3>
      {!editableSubjects.length ? <p className="text-sm text-slate-400">No subject available for marks entry.</p> : (
        <div className="space-y-3">
          {editableSubjects.map((s) => vals[s._id] && (
            <div key={s._id} className="flex items-center justify-between gap-4 flex-wrap p-4 rounded-2xl border border-slate-200 bg-white">
              <div>
                <div className="font-bold text-ink">{s.name}</div>
                <div className="text-xs text-slate-400">{s.teacherId?.name || 'No teacher'}</div>
              </div>
              <div className="flex gap-4 flex-wrap items-center">
                <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-1">Theory</div><MarkInput value={vals[s._id].theory} max={s.theoryMax} onChange={(v) => setVal(s._id, 'theory', v)} /></div>
                {s.practicalMax > 0 && <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-1">Practical</div><MarkInput value={vals[s._id].practical} max={s.practicalMax} onChange={(v) => setVal(s._id, 'practical', v)} /></div>}
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-400 mt-4">Enter a number, or <b>A</b> if the student was absent.</p>
    </Modal>
  );
}

export default function StudentsTab({ cls, students, marks, editableSubjects, canManage, myRequests, reload }) {
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // {student?}
  const [open, setOpen] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const shown = students.filter((s) => !q || `${s.name} ${s.fatherName} ${s.rollNumber}`.toLowerCase().includes(q.toLowerCase()));
  const waiting = myRequests.filter((r) => r.status === 'pending');

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/students/${del._id}`); toast.success('Student removed'); setDel(null); setOpen(null); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-3 flex-wrap justify-between">
        <div className="w-full sm:w-80"><Input icon={Search} placeholder="Search name, father name or roll no" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Button icon={UserPlus} onClick={() => setForm({})}>{canManage ? 'Add student' : 'Request new student'}</Button>
      </div>

      {!canManage && waiting.length > 0 && (
        <Card className="p-4 border-amber-200 bg-amber-50/60">
          <div className="font-bold text-amber-950 flex items-center gap-2 mb-2"><Clock3 className="size-4" /> Waiting for incharge approval</div>
          <div className="flex gap-2 flex-wrap">{waiting.map((r) => <Badge key={r._id} tone="amber">{r.studentId?.name} s/o {r.studentId?.fatherName}</Badge>)}</div>
        </Card>
      )}
      {!canManage && myRequests.some((r) => r.status === 'rejected') && (
        <div className="text-sm text-rose-700 flex items-center gap-2"><XCircle className="size-4" /> Some of your earlier requests were rejected by the incharge.</div>
      )}

      <Card className="overflow-hidden">
        {!shown.length ? (
          <EmptyState icon={Users} title={students.length ? 'No student matches' : 'No students yet'} text={students.length ? 'Try another search.' : canManage ? 'Add the first student of this class.' : 'Request the incharge to add students.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/70 border-b border-slate-100">
                <th className="px-5 py-3.5 font-semibold w-20">Roll</th><th className="px-3 py-3.5 font-semibold">Student</th><th className="px-3 py-3.5 font-semibold hidden sm:table-cell">Father name</th><th className="px-3 py-3.5 font-semibold hidden md:table-cell">Contact</th>
              </tr></thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {shown.map((s, i) => (
                    <motion.tr key={s._id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(i * 0.025, 0.3) }}
                      onClick={() => setOpen(s)} className="border-b border-slate-100 last:border-0 hover:bg-brand-50/40 cursor-pointer transition group">
                      <td className="px-5 py-3 font-bold text-brand-600">{s.rollNumber || '–'}</td>
                      <td className="px-3 py-3"><div className="flex items-center gap-3"><Avatar name={s.name} size="sm" /><span className="font-bold text-ink group-hover:text-brand-700">{s.name}</span></div></td>
                      <td className="px-3 py-3 text-slate-600 hidden sm:table-cell">{s.fatherName}</td>
                      <td className="px-3 py-3 text-slate-500 hidden md:table-cell">{s.contact || '–'}</td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {form && <StudentForm cls={cls} student={form.student} canManage={canManage} onClose={() => setForm(null)} onSaved={() => { setForm(null); setOpen(null); reload(); }} />}
      {open && !form && <StudentModal student={open} cls={cls} marks={marks} editableSubjects={editableSubjects} canManage={canManage}
        onClose={() => setOpen(null)} onChanged={() => reload()} onEdit={() => setForm({ student: open })} onDelete={() => setDel(open)} />}
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} onConfirm={remove} loading={busy} title="Remove this student?" confirmText="Remove student"
        message={<>{del?.name} and all of their marks will be permanently deleted.</>} />
    </div>
  );
}
