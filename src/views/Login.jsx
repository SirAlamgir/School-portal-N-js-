'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, ClipboardCheck, Bell, Users, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { errMsg } from '@/lib/api';
import { Button, Input, Field } from '@/components/ui';

const features = [
  { icon: ClipboardCheck, t: 'Smart result making', d: 'Marks entry with instant validation and ranked result cards.' },
  { icon: Users, t: 'Class & subject teams', d: 'Incharge teachers approve students and track every subject.' },
  { icon: Bell, t: 'Live missing-marks alerts', d: 'Know exactly which teacher still has marks pending.' }
];

export default function Login() {
  const { user, login } = useAuth();
  const router = useRouter();
  useEffect(() => { if (user) router.replace(user.role === 'admin' ? '/admin' : '/teacher'); }, [user, router]);
  const params = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    params.get('deactivated') ? 'Your account has been deactivated by the admin.' : params.get('expired') ? 'Your session expired. Please log in again.' : ''
  );
  const [shake, setShake] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(errMsg(err));
      setShake((s) => s + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen grid lg:grid-cols-[1.1fr_1fr]">
      {/* Brand side */}
      <div className="relative hidden lg:flex flex-col justify-between p-14 text-white overflow-hidden bg-animated">
        <div className="absolute inset-0 dot-grid" />
        <div className="animate-float-a absolute -top-24 -left-20 size-96 rounded-full bg-white/10 blur-2xl" />
        <div className="animate-float-b absolute bottom-10 right-[-6rem] size-[26rem] rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="animate-float-c absolute top-1/3 right-24 size-24 rounded-3xl border border-white/30 bg-white/10 backdrop-blur-sm rotate-12" />
        <div className="animate-float-a absolute bottom-1/3 left-16 size-14 rounded-2xl border border-white/30 bg-white/10 backdrop-blur-sm" />

        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="relative flex items-center gap-3">
          <div className="size-12 rounded-2xl bg-white/15 backdrop-blur grid place-items-center border border-white/25"><GraduationCap className="size-7" /></div>
          <span className="font-display font-bold text-xl tracking-tight">School Result Manager</span>
        </motion.div>

        <div className="relative max-w-lg">
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl xl:text-6xl font-extrabold leading-[1.05]">
            Results, made <span className="text-amber-300">effortless.</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-5 text-lg text-white/80">
            One calm place for teachers to enter marks and for incharges to publish accurate result cards.
          </motion.p>
          <div className="mt-10 space-y-4">
            {features.map((f, i) => (
              <motion.div key={f.t} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + i * 0.12 }}
                className="flex gap-4 items-start rounded-2xl p-4 bg-white/10 border border-white/15 backdrop-blur-sm">
                <div className="size-10 rounded-xl bg-white/15 grid place-items-center shrink-0"><f.icon className="size-5" /></div>
                <div>
                  <div className="font-bold">{f.t}</div>
                  <div className="text-sm text-white/70">{f.d}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="relative text-sm text-white/60">© {new Date().getFullYear()} School Result Manager</div>
      </div>

      {/* Form side */}
      <div className="relative grid place-items-center p-6 sm:p-12 bg-[#f5f6fb] overflow-hidden">
        <div className="absolute -top-32 -right-32 size-96 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 size-96 rounded-full bg-amber-200/40 blur-3xl" />

        <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="relative w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="size-11 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center shadow-lg shadow-brand-600/30"><GraduationCap className="size-6" /></div>
            <span className="font-display font-bold text-lg text-ink">School Result Manager</span>
          </div>

          <div className="glass rounded-3xl border border-white shadow-[0_30px_80px_-30px_rgba(81,67,229,.45)] p-8 sm:p-10">
            <div className="size-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center shadow-lg shadow-brand-600/30 mb-6">
              <ShieldCheck className="size-7" />
            </div>
            <h2 className="text-3xl font-extrabold text-ink">Welcome back</h2>
            <p className="text-slate-500 mt-1.5 mb-7">Log in with the email and password given by your school admin.</p>

            <form onSubmit={submit} className="space-y-4">
              <Field label="Email">
                <Input icon={Mail} type="email" required autoFocus placeholder="you@school.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label="Password">
                <div className="relative">
                  <Input icon={Lock} type={show ? 'text' : 'password'} required placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="pr-11" />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-600 cursor-pointer" aria-label="Toggle password">
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>

              {error && (
                <motion.div key={shake} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="animate-shake flex gap-2.5 items-start text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                  <AlertCircle className="size-4 mt-0.5 shrink-0" /> {error}
                </motion.div>
              )}

              <Button type="submit" size="lg" loading={loading} className="w-full group">
                Log in <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </Button>
            </form>
          </div>
          <p className="text-center text-xs text-slate-400 mt-6">Forgot your password? Ask the school admin to reset it.</p>
        </motion.div>
      </div>
    </motion.div>
  );
}
