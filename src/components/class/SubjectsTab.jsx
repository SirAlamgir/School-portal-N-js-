'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, BookOpen, UserRound } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { Button, IconButton, Card, Badge, Modal, ConfirmDialog, Field, Input, Select, EmptyState, Avatar, stagger, rise } from '@/components/ui';

function SubjectForm({ cls, subject, teachers, onClose, onSaved }) {
  const [f, setF] = useState({ name: subject?.name || '', teacherId: subject?.teacherId?._id || '', theoryMax: subject?.theoryMax ?? 100, practicalMax: subject?.practicalMax ?? 0 });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e?.preventDefault();
    setBusy(true);
    try {
      const body = { ...f, theoryMax: Number(f.theoryMax), practicalMax: Number(f.practicalMax || 0), classId: cls._id };
      if (subject) await api.patch(`/subjects/${subject._id}`, body); else await api.post('/subjects', body);
      toast.success(subject ? 'Subject updated' : 'Subject added');
      onSaved();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={subject ? 'Edit subject' : 'Add subject'} subtitle="Choose the teacher who will enter the marks of this subject."
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>{subject ? 'Save changes' : 'Add subject'}</Button></>}>
      <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
        <Field label="Subject name" required className="sm:col-span-2"><Input required autoFocus value={f.name} onChange={set('name')} placeholder="e.g. Mathematics" /></Field>
        <Field label="Subject teacher" className="sm:col-span-2">
          <Select value={f.teacherId} onChange={set('teacherId')}>
            <option value="">— Assign later —</option>
            {teachers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
          </Select>
        </Field>
        <Field label="Theory total marks" required><Input required type="number" min={1} max={1000} value={f.theoryMax} onChange={set('theoryMax')} /></Field>
        <Field label="Practical total marks" hint="Use 0 if the subject has no practical"><Input type="number" min={0} max={1000} value={f.practicalMax} onChange={set('practicalMax')} /></Field>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

export default function SubjectsTab({ cls, reload }) {
  const [teachers, setTeachers] = useState([]);
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/users/directory').then((r) => setTeachers(r.data)); }, []);

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/subjects/${modal.s._id}`); toast.success('Subject removed'); setModal(null); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <p className="text-sm text-slate-500">Subjects of this class and who teaches them. Each subject teacher enters their own marks.</p>
        <Button icon={Plus} onClick={() => setModal({ type: 'form' })}>Add subject</Button>
      </div>

      {!cls.subjects.length ? (
        <Card><EmptyState icon={BookOpen} title="No subjects yet" text="Add subjects and assign a teacher to each." action={<Button icon={Plus} onClick={() => setModal({ type: 'form' })}>Add subject</Button>} /></Card>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {cls.subjects.map((s) => (
            <motion.div variants={rise} key={s._id}>
              <Card hover className="p-5">
                <div className="flex justify-between items-start">
                  <div className="size-11 rounded-xl bg-brand-50 text-brand-600 grid place-items-center"><BookOpen className="size-5" /></div>
                  <div className="flex"><IconButton icon={Pencil} label="Edit" onClick={() => setModal({ type: 'form', s })} /><IconButton icon={Trash2} label="Remove" tone="rose" onClick={() => setModal({ type: 'del', s })} /></div>
                </div>
                <div className="text-lg font-extrabold text-ink mt-3">{s.name}</div>
                <div className="flex gap-1.5 mt-2 flex-wrap"><Badge tone="brand">Theory {s.theoryMax}</Badge>{s.practicalMax > 0 && <Badge tone="blue">Practical {s.practicalMax}</Badge>}</div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2.5 text-sm">
                  {s.teacherId ? <><Avatar name={s.teacherId.name} size="sm" /><span className="font-semibold text-slate-700">{s.teacherId.name}</span></> : <Badge tone="amber"><UserRound className="size-3" /> No teacher assigned</Badge>}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {modal?.type === 'form' && <SubjectForm cls={cls} subject={modal.s} teachers={teachers} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} />}
      <ConfirmDialog open={modal?.type === 'del'} onClose={() => setModal(null)} onConfirm={remove} loading={busy} title="Remove this subject?" confirmText="Remove subject"
        message={<>{modal?.s?.name} and every mark entered for it will be deleted.</>} />
    </div>
  );
}
