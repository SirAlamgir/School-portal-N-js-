'use client';

import { Printer, GraduationCap } from 'lucide-react';
import { Modal, Button, Badge } from '@/components/ui';
import { fmtDate, classLabel } from '@/lib/utils';

const tone = { Pass: 'green', Fail: 'red', Incomplete: 'amber' };

export default function ReportCard({ cls, subjects, row, onClose }) {
  const s = row.student;
  return (
    <Modal open onClose={onClose} size="lg" title="Result card" footer={<><Button variant="secondary" onClick={onClose}>Close</Button><Button icon={Printer} onClick={() => window.print()}>Print</Button></>}>
      <div className="border-2 border-slate-800 rounded-xl p-6 sm:p-8 bg-white">
        <div className="text-center border-b-2 border-slate-800 pb-4 mb-5">
          <div className="mx-auto size-12 rounded-full border-2 border-slate-800 grid place-items-center mb-2"><GraduationCap className="size-6" /></div>
          <div className="text-2xl font-extrabold tracking-wide uppercase">Result Card</div>
          <div className="text-sm text-slate-600">Session {cls.session} • Class {classLabel(cls)}</div>
        </div>

        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm mb-5">
          <div><span className="text-slate-500">Student:</span> <b>{s.name}</b></div>
          <div><span className="text-slate-500">Father name:</span> <b>{s.fatherName}</b></div>
          <div><span className="text-slate-500">Roll no:</span> <b>{s.rollNumber || '-'}</b></div>
          <div><span className="text-slate-500">Date of birth:</span> <b>{fmtDate(s.dob)}</b></div>
        </div>

        <table className="w-full text-sm border border-slate-300">
          <thead><tr className="bg-slate-100 text-left">
            <th className="border border-slate-300 px-3 py-2">Subject</th><th className="border border-slate-300 px-3 py-2 text-center">Theory</th><th className="border border-slate-300 px-3 py-2 text-center">Practical</th>
            <th className="border border-slate-300 px-3 py-2 text-center">Total</th><th className="border border-slate-300 px-3 py-2 text-center">Obtained</th><th className="border border-slate-300 px-3 py-2 text-center">Status</th>
          </tr></thead>
          <tbody>
            {subjects.map((sub, i) => {
              const c = row.cells[i];
              return (
                <tr key={sub._id}>
                  <td className="border border-slate-300 px-3 py-2 font-semibold">{sub.name}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{c.theory === '' ? '-' : c.theory}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{sub.practicalMax > 0 ? (c.practical === '' ? '-' : c.practical) : 'N/A'}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{c.max}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-bold">{c.obtained ?? '-'}</td>
                  <td className="border border-slate-300 px-3 py-2 text-center">{c.status === 'missing' ? 'Pending' : c.status === 'pass' ? 'Pass' : c.status === 'absent' ? 'Absent' : 'Fail'}</td>
                </tr>
              );
            })}
            <tr className="bg-slate-50 font-bold">
              <td className="border border-slate-300 px-3 py-2" colSpan={3}>Grand total</td>
              <td className="border border-slate-300 px-3 py-2 text-center">{row.max}</td>
              <td className="border border-slate-300 px-3 py-2 text-center">{row.obtained}</td>
              <td className="border border-slate-300 px-3 py-2" />
            </tr>
          </tbody>
        </table>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 text-center">
          {[['Percentage', row.percentage === null ? '-' : `${row.percentage}%`], ['Grade', row.grade || '-'], ['Position', row.rank ? `#${row.rank}` : '-'], ['Result', row.result]].map(([l, v]) => (
            <div key={l} className="border border-slate-300 rounded-lg py-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">{l}</div>
              <div className="text-xl font-extrabold mt-0.5">{l === 'Result' ? <Badge tone={tone[v]} className="text-sm">{v}</Badge> : v}</div>
            </div>
          ))}
        </div>
        {row.result === 'Incomplete' && <p className="text-xs text-amber-700 mt-3">Some subject marks are still pending, so the final result is not ready.</p>}

        <div className="grid grid-cols-3 gap-6 mt-14 text-center text-xs text-slate-500">
          {['Class incharge', 'Examination controller', 'Principal'].map((x) => <div key={x} className="border-t border-slate-500 pt-1.5">{x}</div>)}
        </div>
      </div>
    </Modal>
  );
}
