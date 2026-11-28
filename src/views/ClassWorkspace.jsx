'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams, useRouter, usePathname } from 'next/navigation';
import { ArrowLeft, Users, ClipboardEdit, Inbox, FileBarChart, BookOpen, Crown, UserCog, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge, Tabs, Skeleton, Button } from '@/components/ui';
import { classLabel } from '@/lib/utils';
import StudentsTab from '@/components/class/StudentsTab';
import MarksTab from '@/components/class/MarksTab';
import RequestsTab from '@/components/class/RequestsTab';
import SubjectsTab from '@/components/class/SubjectsTab';
import ResultsTab from '@/components/class/ResultsTab';
import { ClassForm } from '@/views/admin/Classes';

export default function ClassWorkspace() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [cls, setCls] = useState(null);
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [version, setVersion] = useState(0);
  const [edit, setEdit] = useState(false);

  const isAdmin = user.role === 'admin';
  const backTo = isAdmin ? '/admin/classes' : '/teacher/result';

  const reload = useCallback(async () => {
    try {
      const { data: c } = await api.get(`/classes/${id}`);
      const manage = isAdmin || c.myRole.isIncharge;
      const [st, mk, rq] = await Promise.all([
        api.get(`/students/class/${id}`),
        api.get(`/marks/class/${id}`),
        manage ? api.get('/requests/pending', { params: { classId: id } }) : api.get('/requests/mine')
      ]);
      setCls(c);
      setStudents(st.data);
      setMarks(mk.data);
      setRequests(manage ? rq.data : rq.data.filter((r) => String(r.classId?._id || r.classId) === String(id)));
      setVersion((v) => v + 1);
    } catch (e) {
      toast.error(errMsg(e));
      if ([403, 404].includes(e.response?.status)) router.replace(backTo);
    }
  }, [id, isAdmin, router, backTo]);

  useEffect(() => { setCls(null); reload(); }, [reload]);

  const canManage = Boolean(cls && (isAdmin || cls.myRole.isIncharge));
  const editableSubjects = useMemo(() => {
    if (!cls) return [];
    return canManage ? cls.subjects : cls.subjects.filter((s) => cls.myRole.subjectIds.includes(String(s._id)));
  }, [cls, canManage]);

  const tabs = useMemo(() => {
    const t = [{ key: 'students', label: 'Students', icon: Users }, { key: 'marks', label: 'Enter marks', icon: ClipboardEdit }];
    if (canManage) t.push({ key: 'requests', label: 'Requests', icon: Inbox, badge: requests.length }, { key: 'results', label: 'Results', icon: FileBarChart }, { key: 'subjects', label: 'Subjects', icon: BookOpen });
    return t;
  }, [canManage, requests.length]);

  if (!cls) return <div className="space-y-5"><Skeleton className="h-32" /><Skeleton className="h-12 w-96" /><Skeleton className="h-72" /></div>;

  const tab = tabs.find((t) => t.key === params.get('tab'))?.key || 'students';
  const mySubjects = cls.subjects.filter((s) => cls.myRole.subjectIds.includes(String(s._id)));

  return (
    <>
      <Link href={backTo} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-brand-600 mb-4 group"><ArrowLeft className="size-4 group-hover:-translate-x-1 transition" /> {isAdmin ? 'All classes' : 'My classes'}</Link>

      <div className="relative overflow-hidden rounded-3xl bg-animated text-white p-7 sm:p-8 mb-6">
        <div className="absolute inset-0 dot-grid" />
        <div className="animate-float-b absolute -right-10 -top-14 size-52 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap gap-6 justify-between items-end">
          <div>
            <div className="text-white/70 text-sm font-medium">Session {cls.session}</div>
            <h1 className="text-4xl sm:text-5xl font-extrabold mt-1">Class {classLabel(cls)}</h1>
            <div className="flex gap-2 flex-wrap mt-4">
              {canManage && !isAdmin && <Badge tone="amber"><Crown className="size-3" /> You are the class incharge</Badge>}
              {!canManage && mySubjects.map((s) => <Badge key={s._id} tone="brand" className="!bg-white/20 !text-white !ring-white/30">{s.name} teacher</Badge>)}
              <Badge tone="slate" className="!bg-white/15 !text-white !ring-white/25"><UserCog className="size-3" /> {cls.classTeacher ? `Incharge: ${cls.classTeacher.name}` : 'No incharge'}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center"><div className="text-4xl font-display font-extrabold">{cls.studentCount}</div><div className="text-xs text-white/70">Students</div></div>
            <div className="w-px h-10 bg-white/25" />
            <div className="text-center"><div className="text-4xl font-display font-extrabold">{cls.subjects.length}</div><div className="text-xs text-white/70">Subjects</div></div>
            {isAdmin && <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(true)}>Edit class</Button>}
          </div>
        </div>
      </div>

      <div className="mb-6"><Tabs id="class-tabs" tabs={tabs} value={tab} onChange={(k) => router.replace(`${pathname}?tab=${k}`, { scroll: false })} /></div>

      {tab === 'students' && <StudentsTab cls={cls} students={students} marks={marks} editableSubjects={editableSubjects} canManage={canManage} myRequests={canManage ? [] : requests} reload={reload} />}
      {tab === 'marks' && <MarksTab cls={cls} students={students} marks={marks} subjects={editableSubjects} reload={reload} />}
      {tab === 'requests' && canManage && <RequestsTab requests={requests} reload={reload} />}
      {tab === 'results' && canManage && <ResultsTab cls={cls} refreshKey={version} />}
      {tab === 'subjects' && canManage && <SubjectsTab cls={cls} reload={reload} />}

      {edit && <ClassForm cls={cls} onClose={() => setEdit(false)} onSaved={() => { setEdit(false); reload(); }} />}
    </>
  );
}
