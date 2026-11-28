'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { UserPlus, Search, Pencil, KeyRound, Power, Trash2, Eye, Copy, Check, Wand2, Phone, Mail, GraduationCap, BookOpen, Users } from 'lucide-react';
import api, { errMsg } from '@/lib/api';
import { useGet } from '@/lib/useGet';
import { Button, IconButton, Card, Badge, Modal, ConfirmDialog, Field, Input, Avatar, EmptyState, Skeleton, PageHeader, cx } from '@/components/ui';
import { genPassword, timeAgo, fmtDateTime } from '@/lib/utils';

const statusOf = (t) => (!t.isActive ? 'deactivated' : t.isOnline ? 'online' : 'offline');
const StatusBadge = ({ t }) => {
  const s = statusOf(t);
  return s === 'deactivated' ? <Badge tone="red" dot>Deactivated</Badge> : s === 'online' ? <Badge tone="green" dot pulse>Online</Badge> : <Badge tone="slate" dot>Offline</Badge>;
};

function CopyRow({ label, value }) {
  const [done, setDone] = useState(false);
  const copy = async () => { await navigator.clipboard?.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); };
  return (
    <div className="flex items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3">
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{label}</div>
        <div className="font-mono text-sm font-semibold text-ink truncate">{value}</div>
      </div>
      <IconButton icon={done ? Check : Copy} label="Copy" tone={done ? 'emerald' : 'brand'} onClick={copy} />
    </div>
  );
}

function CredentialsModal({ data, onClose }) {
  if (!data) return null;
  const all = `Email: ${data.email}\nPassword: ${data.password}`;
  return (
    <Modal open onClose={onClose} title={data.title} subtitle="Share these login details with the teacher. The password cannot be viewed again later."
      footer={<><Button variant="secondary" icon={Copy} onClick={() => { navigator.clipboard?.writeText(all); toast.success('Copied'); }}>Copy both</Button><Button onClick={onClose}>Done</Button></>}>
      <div className="space-y-3 rounded-2xl bg-brand-50/60 border border-brand-100 p-4">
        <CopyRow label="Email" value={data.email} />
        <CopyRow label="Password" value={data.password} />
      </div>
    </Modal>
  );
}

function TeacherForm({ teacher, onClose, onSaved }) {
  const editing = Boolean(teacher);
  const [f, setF] = useState({ name: teacher?.name || '', email: teacher?.email || '', phone: teacher?.phone || '', qualification: teacher?.qualification || '', password: editing ? '' : genPassword() });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editing) {
        await api.put(`/users/${teacher._id}`, f);
        toast.success('Teacher updated');
        onSaved();
      } else {
        const { data } = await api.post('/users', f);
        toast.success('Teacher account created');
        onSaved({ title: 'Teacher account created', ...data.loginDetails });
      }
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title={editing ? 'Edit teacher' : 'Add new teacher'} subtitle={editing ? 'Update the teacher profile.' : 'Create the account and hand over the login details.'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={submit} icon={editing ? Check : UserPlus}>{editing ? 'Save changes' : 'Create account'}</Button></>}>
      <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4">
        <Field label="Full name" required className="sm:col-span-2"><Input required value={f.name} onChange={set('name')} placeholder="e.g. Ayesha Khan" /></Field>
        <Field label="Login email" required className="sm:col-span-2"><Input required type="email" value={f.email} onChange={set('email')} placeholder="teacher@school.com" /></Field>
        <Field label="Phone"><Input value={f.phone} onChange={set('phone')} placeholder="03xx xxxxxxx" /></Field>
        <Field label="Qualification"><Input value={f.qualification} onChange={set('qualification')} placeholder="e.g. M.Sc Maths" /></Field>
        {!editing && (
          <Field label="Password" required hint="At least 6 characters" className="sm:col-span-2">
            <div className="flex gap-2">
              <Input required minLength={6} value={f.password} onChange={set('password')} className="font-mono" />
              <Button type="button" variant="soft" icon={Wand2} onClick={() => setF({ ...f, password: genPassword() })}>Generate</Button>
            </div>
          </Field>
        )}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

function ResetPassword({ teacher, onClose, onDone }) {
  const [pw, setPw] = useState(genPassword());
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { const { data } = await api.patch(`/users/${teacher._id}/reset-password`, { password: pw }); toast.success('Password updated'); onDone({ title: 'New password set', ...data.loginDetails }); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open onClose={onClose} size="sm" title="Reset password" subtitle={teacher.name}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save} icon={KeyRound}>Update password</Button></>}>
      <Field label="New password" hint="At least 6 characters">
        <div className="flex gap-2">
          <Input value={pw} onChange={(e) => setPw(e.target.value)} className="font-mono" />
          <Button variant="soft" icon={Wand2} onClick={() => setPw(genPassword())} aria-label="Generate" />
        </div>
      </Field>
    </Modal>
  );
}

function Details({ t, onClose }) {
  return (
    <Modal open onClose={onClose} size="lg" title="Teacher details">
      <div className="flex items-center gap-4 mb-6">
        <Avatar name={t.name} size="lg" />
        <div className="flex-1">
          <div className="text-2xl font-extrabold text-ink">{t.name}</div>
          <div className="text-slate-500 text-sm">{t.qualification || 'No qualification added'}</div>
        </div>
        <StatusBadge t={t} />
      </div>
      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        {[[Mail, 'Email', t.email], [Phone, 'Phone', t.phone || '-'], [Users, 'Last login', fmtDateTime(t.lastLogin)], [Users, 'Last logout', fmtDateTime(t.lastLogout)]].map(([I, l, v]) => (
          <div key={l} className="flex gap-3 items-center p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <I className="size-4 text-brand-500" />
            <div><div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{l}</div><div className="text-sm font-semibold text-ink">{v}</div></div>
          </div>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <h4 className="font-bold text-ink flex items-center gap-2 mb-2"><GraduationCap className="size-4 text-brand-500" /> Class incharge of</h4>
          {t.assignedClasses.length ? <div className="flex flex-wrap gap-2">{t.assignedClasses.map((c) => <Badge key={c._id} tone="brand">{c.label} • {c.students} students</Badge>)}</div> : <p className="text-sm text-slate-400">No class assigned</p>}
        </div>
        <div>
          <h4 className="font-bold text-ink flex items-center gap-2 mb-2"><BookOpen className="size-4 text-brand-500" /> Teaches subjects</h4>
          {t.assignedSubjects.length ? <div className="flex flex-wrap gap-2">{t.assignedSubjects.map((s) => <Badge key={s._id} tone="blue">{s.label}</Badge>)}</div> : <p className="text-sm text-slate-400">No subject assigned</p>}
        </div>
      </div>
    </Modal>
  );
}

export default function Teachers() {
  const [list, load] = useGet('/users', { poll: 30000 });
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState(null); // {type, t}
  const [creds, setCreds] = useState(null);
  const [busy, setBusy] = useState(false);


  const shown = useMemo(() => (list || []).filter((t) => {
    const s = statusOf(t);
    const okF = filter === 'all' || s === filter;
    const okQ = !q || `${t.name} ${t.email} ${t.phone}`.toLowerCase().includes(q.toLowerCase());
    return okF && okQ;
  }), [list, q, filter]);

  const counts = useMemo(() => {
    const c = { all: 0, online: 0, offline: 0, deactivated: 0 };
    (list || []).forEach((t) => { c.all++; c[statusOf(t)]++; });
    return c;
  }, [list]);

  const toggle = async () => {
    setBusy(true);
    try { const { data } = await api.patch(`/users/${modal.t._id}/toggle-active`); toast.success(data.message); setModal(null); load(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/users/${modal.t._id}`); toast.success('Teacher deleted'); setModal(null); load(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const tabs = [['all', 'All'], ['online', 'Online'], ['offline', 'Offline'], ['deactivated', 'Deactivated']];

  return (
    <>
      <PageHeader title="Teachers" subtitle="Create accounts, see who is logged in, deactivate or update anyone."
        actions={<Button icon={UserPlus} onClick={() => setModal({ type: 'form' })}>Add teacher</Button>} />

      <Card className="p-4 mb-5 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="md:w-80"><Input icon={Search} placeholder="Search name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="flex gap-1.5 flex-wrap">
          {tabs.map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={cx('px-3.5 h-9 rounded-xl text-sm font-semibold transition cursor-pointer', filter === k ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25' : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700')}>
              {l} <span className={cx('ml-1 text-xs', filter === k ? 'text-white/80' : 'text-slate-400')}>{counts[k]}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {!list ? (
          <div className="p-5 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
        ) : !shown.length ? (
          <EmptyState icon={Users} title={list.length ? 'No teachers match' : 'No teachers yet'} text={list.length ? 'Try a different search or filter.' : 'Add your first teacher to get started.'}
            action={!list.length && <Button icon={UserPlus} onClick={() => setModal({ type: 'form' })}>Add teacher</Button>} />
        ) : (
          <>
          <div className="md:hidden divide-y divide-slate-100">
            {shown.map((t) => (
              <div key={t._id} className={cx('p-4', !t.isActive && 'bg-rose-50/40')}>
                <div className="flex items-center gap-3">
                  <Avatar name={t.name} className={!t.isActive ? 'grayscale opacity-60' : ''} />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-ink truncate">{t.name}</div>
                    <div className="text-xs text-slate-400 truncate">{t.email}</div>
                  </div>
                  <StatusBadge t={t} />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {t.assignedClasses.map((c) => <Badge key={c._id} tone="brand">Incharge {c.label}</Badge>)}
                  {t.assignedSubjects.map((x) => <Badge key={x._id} tone="blue">{x.name}</Badge>)}
                  {!t.assignedClasses.length && !t.assignedSubjects.length && <span className="text-xs text-slate-300">Nothing assigned yet</span>}
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-slate-400">Last login: {timeAgo(t.lastLogin)}</span>
                  <div className="flex">
                    <IconButton icon={Eye} label="View details" tone="brand" onClick={() => setModal({ type: 'view', t })} />
                    <IconButton icon={Pencil} label="Edit" onClick={() => setModal({ type: 'form', t })} />
                    <IconButton icon={KeyRound} label="Reset password" tone="amber" onClick={() => setModal({ type: 'pw', t })} />
                    <IconButton icon={Power} label={t.isActive ? 'Deactivate' : 'Activate'} tone={t.isActive ? 'rose' : 'emerald'} onClick={() => setModal({ type: 'toggle', t })} />
                    <IconButton icon={Trash2} label="Delete" tone="rose" onClick={() => setModal({ type: 'delete', t })} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto hidden md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/70 border-b border-slate-100">
                  <th className="px-5 py-3.5 font-semibold">Teacher</th>
                  <th className="px-3 py-3.5 font-semibold">Status</th>
                  <th className="px-3 py-3.5 font-semibold hidden lg:table-cell">Last login</th>
                  <th className="px-3 py-3.5 font-semibold hidden xl:table-cell">Assigned</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {shown.map((t, i) => (
                    <motion.tr key={t._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}
                      className={cx('border-b border-slate-100 last:border-0 hover:bg-brand-50/30 transition', !t.isActive && 'bg-rose-50/30')}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar name={t.name} className={!t.isActive ? 'grayscale opacity-60' : ''} />
                          <div className="min-w-0">
                            <div className="font-bold text-ink truncate">{t.name}</div>
                            <div className="text-xs text-slate-400 truncate">{t.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5"><StatusBadge t={t} /></td>
                      <td className="px-3 py-3.5 text-slate-500 hidden lg:table-cell">
                        <div>{timeAgo(t.lastLogin)}</div>
                        {t.lastLogout && !t.isOnline && <div className="text-xs text-slate-400">out {timeAgo(t.lastLogout)}</div>}
                      </td>
                      <td className="px-3 py-3.5 hidden xl:table-cell">
                        <div className="flex gap-1.5 flex-wrap max-w-xs">
                          {t.assignedClasses.map((c) => <Badge key={c._id} tone="brand">Incharge {c.label}</Badge>)}
                          {t.assignedSubjects.slice(0, 2).map((s) => <Badge key={s._id} tone="blue">{s.name}</Badge>)}
                          {t.assignedSubjects.length > 2 && <Badge>+{t.assignedSubjects.length - 2}</Badge>}
                          {!t.assignedClasses.length && !t.assignedSubjects.length && <span className="text-xs text-slate-300">Nothing yet</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-0.5">
                          <IconButton icon={Eye} label="View details" tone="brand" onClick={() => setModal({ type: 'view', t })} />
                          <IconButton icon={Pencil} label="Edit" onClick={() => setModal({ type: 'form', t })} />
                          <IconButton icon={KeyRound} label="Reset password" tone="amber" onClick={() => setModal({ type: 'pw', t })} />
                          <IconButton icon={Power} label={t.isActive ? 'Deactivate' : 'Activate'} tone={t.isActive ? 'rose' : 'emerald'} onClick={() => setModal({ type: 'toggle', t })} />
                          <IconButton icon={Trash2} label="Delete" tone="rose" onClick={() => setModal({ type: 'delete', t })} />
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          </>
        )}
      </Card>

      {modal?.type === 'form' && <TeacherForm teacher={modal.t} onClose={() => setModal(null)} onSaved={(c) => { setModal(null); if (c) setCreds(c); load(); }} />}
      {modal?.type === 'pw' && <ResetPassword teacher={modal.t} onClose={() => setModal(null)} onDone={(c) => { setModal(null); setCreds(c); }} />}
      {modal?.type === 'view' && <Details t={modal.t} onClose={() => setModal(null)} />}
      <CredentialsModal data={creds} onClose={() => setCreds(null)} />
      <ConfirmDialog open={modal?.type === 'toggle'} onClose={() => setModal(null)} onConfirm={toggle} loading={busy} tone={modal?.t?.isActive ? 'danger' : 'warn'}
        title={modal?.t?.isActive ? 'Deactivate this teacher?' : 'Activate this teacher?'} confirmText={modal?.t?.isActive ? 'Deactivate' : 'Activate'}
        message={modal?.t?.isActive ? <>{modal?.t?.name} will be logged out and will not be able to log in until you activate the account again. Their data stays safe.</> : <>{modal?.t?.name} will be able to log in again.</>} />
      <ConfirmDialog open={modal?.type === 'delete'} onClose={() => setModal(null)} onConfirm={remove} loading={busy} title="Delete this teacher?" confirmText="Delete forever"
        message={<>{modal?.t?.name} will be permanently removed and unassigned from all classes and subjects. This cannot be undone. Consider deactivating instead.</>} />
    </>
  );
}
