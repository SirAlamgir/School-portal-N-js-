'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Users, BookOpen, School, UserCog, Inbox } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { Button, IconButton, Card, Badge, Modal, ConfirmDialog, Field, Input, Select, EmptyState, Skeleton, PageHeader, stagger, rise } from '@/components/ui';
import { classLabel } from '@/lib/utils';

export function ClassForm({ cls, onClose, onSaved }) {
  const [teachers, setTeachers] = useState([]);
  const [f, setF] = useState({ name: cls?.name || '', section: cls?.section || '', session: cls?.session || `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(2)}`, classTeacher: cls?.classTeacher?._id || '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get('/users/directory').then((r) => setTeachers(r.data)); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e?.preventDefault();
    setBusy(true);
    try {
      if (cls) await api.patch(`/classes/${cls._id}`, f); else await api.post('/classes', f);
      toast.success(cls ? 'Class updated' : 'Class created');
      onSaved();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={cls ? 'Edit class' : 'Create class'} subtitle="The class incharge will manage students, subjects and results."
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={submit}>{cls ? 'Save changes' : 'Create class'}</Button></>}>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
        <Field label="Class" required><Input required value={f.name} onChange={set('name')} placeholder="e.g. 10th" /></Field>
        <Field label="Section"><Input value={f.section} onChange={set('section')} placeholder="e.g. A" /></Field>
        <Field label="Session"><Input value={f.session} onChange={set('session')} placeholder="2025-26" /></Field>
        <Field label="Class incharge">
          <Select value={f.classTeacher} onChange={set('classTeacher')}>
            <option value="">— Assign later —</option>
            {teachers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
          </Select>
        </Field>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

export default function AdminClasses() {
  const [list, setList] = useState(null);
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.get('/classes').then((r) => setList(r.data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/classes/${modal.c._id}`); toast.success('Class deleted'); setModal(null); load(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Classes & subjects" subtitle="Create classes, choose the class incharge, then open a class to manage its subjects and students."
        actions={<Button icon={Plus} onClick={() => setModal({ type: 'form' })}>New class</Button>} />

      {!list ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-52" />)}</div>
      ) : !list.length ? (
        <Card><EmptyState icon={School} title="No classes yet" text="Create a class and assign a class incharge." action={<Button icon={Plus} onClick={() => setModal({ type: 'form' })}>Create class</Button>} /></Card>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {list.map((c) => (
            <motion.div variants={rise} key={c._id}>
              <Card hover className="p-5 h-full flex flex-col relative group overflow-hidden">
                <div className="absolute -right-8 -top-8 size-28 rounded-full bg-brand-100/60 group-hover:scale-150 transition duration-500" />
                <div className="relative flex items-start justify-between">
                  <div>
                    <div className="text-2xl font-extrabold text-ink font-display">{classLabel(c)}</div>
                    <div className="text-xs text-slate-400 font-medium">Session {c.session}</div>
                  </div>
                  <div className="flex">
                    <IconButton icon={Pencil} label="Edit" onClick={() => setModal({ type: 'form', c })} />
                    <IconButton icon={Trash2} label="Delete" tone="rose" onClick={() => setModal({ type: 'delete', c })} />
                  </div>
                </div>
                <div className="relative mt-4 flex items-center gap-2 text-sm">
                  <UserCog className="size-4 text-brand-500" />
                  {c.classTeacher ? <span className="font-semibold text-slate-700">{c.classTeacher.name}</span> : <Badge tone="amber">No incharge</Badge>}
                </div>
                <div className="relative mt-4 flex gap-2 flex-wrap">
                  <Badge tone="brand"><Users className="size-3" /> {c.studentCount} students</Badge>
                  <Badge tone="blue"><BookOpen className="size-3" /> {c.subjects.length} subjects</Badge>
                  {c.pendingRequests > 0 && <Badge tone="amber"><Inbox className="size-3" /> {c.pendingRequests} requests</Badge>}
                </div>
                <div className="relative mt-auto pt-5">
                  <Link href={`/admin/classes/${c._id}`} className="block text-center h-10 leading-10 rounded-xl bg-brand-50 text-brand-700 font-semibold text-sm hover:bg-brand-600 hover:text-white transition">Open class</Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {modal?.type === 'form' && <ClassForm cls={modal.c} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />}
      <ConfirmDialog open={modal?.type === 'delete'} onClose={() => setModal(null)} onConfirm={remove} loading={busy} title="Delete this class?" confirmText="Delete class"
        message={<>{classLabel(modal?.c)} together with its subjects, students and all marks will be permanently deleted.</>} />
    </>
  );
}
