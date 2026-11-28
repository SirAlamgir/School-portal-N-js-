'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, animate } from 'framer-motion';
import { Loader2, X, Inbox, AlertTriangle } from 'lucide-react';
import { initials } from '@/lib/utils';

export const cx = (...a) => a.filter(Boolean).join(' ');

/* ---------------- Button ---------------- */
const variants = {
  primary: 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/25 hover:shadow-brand-600/40 hover:-translate-y-0.5',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:border-brand-300 hover:text-brand-700 hover:bg-brand-50/60',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'text-slate-600 hover:bg-slate-100',
  danger: 'bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-lg shadow-rose-600/20 hover:-translate-y-0.5',
  success: 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-600/20 hover:-translate-y-0.5',
  warn: 'bg-amber-100 text-amber-800 hover:bg-amber-200'
};
const sizes = { sm: 'h-9 sm:h-8 px-3 text-xs gap-1.5 rounded-lg', md: 'h-11 sm:h-10 px-4 text-sm gap-2 rounded-xl', lg: 'h-12 px-6 text-sm gap-2 rounded-xl' };

export function Button({ variant = 'primary', size = 'md', loading, icon: Icon, children, className, disabled, ...p }) {
  return (
    <button
      disabled={disabled || loading}
      className={cx(
        'inline-flex items-center justify-center font-semibold transition-all duration-200 active:scale-[.97] disabled:opacity-55 disabled:pointer-events-none cursor-pointer whitespace-nowrap',
        variants[variant], sizes[size], className
      )}
      {...p}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : Icon && <Icon className="size-4" />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, tone = 'slate', className, ...p }) {
  const tones = {
    slate: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
    brand: 'text-brand-600 hover:bg-brand-50',
    rose: 'text-rose-500 hover:bg-rose-50 hover:text-rose-700',
    amber: 'text-amber-600 hover:bg-amber-50',
    emerald: 'text-emerald-600 hover:bg-emerald-50'
  };
  return (
    <button title={label} aria-label={label} className={cx('size-10 sm:size-8 grid place-items-center rounded-lg transition cursor-pointer active:scale-90', tones[tone], className)} {...p}>
      <Icon className="size-4" />
    </button>
  );
}

/* ---------------- Surfaces ---------------- */
export function Card({ className, children, hover, ...p }) {
  return (
    <div
      className={cx('bg-white rounded-2xl border border-slate-200/70 shadow-[0_1px_2px_rgba(20,26,74,.04),0_8px_24px_-12px_rgba(20,26,74,.10)]',
        hover && 'transition duration-300 active:scale-[.985] sm:hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(81,67,229,.30)] hover:border-brand-200', className)}
      {...p}
    >
      {children}
    </div>
  );
}

const tones = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-rose-50 text-rose-700 ring-rose-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200'
};
export function Badge({ tone = 'slate', dot, pulse, children, className }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset', tones[tone], className)}>
      {dot && <span className={cx('size-1.5 rounded-full bg-current', pulse && 'pulse-online')} />}
      {children}
    </span>
  );
}

/* ---------------- Forms ---------------- */
export function Field({ label, hint, error, required, children, className }) {
  return (
    <label className={cx('block', className)}>
      {label && (
        <span className="block text-[13px] font-semibold text-slate-700 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </span>
      )}
      {children}
      {error ? <span className="block text-xs text-rose-600 mt-1">{error}</span> : hint && <span className="block text-xs text-slate-400 mt-1">{hint}</span>}
    </label>
  );
}

const inputCls = 'w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100';
export const Input = forwardRef(function Input({ className, icon: Icon, ...p }, ref) {
  if (!Icon) return <input ref={ref} className={cx(inputCls, className)} {...p} />;
  return (
    <div className="relative">
      <Icon className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input ref={ref} className={cx(inputCls, 'pl-10', className)} {...p} />
    </div>
  );
});
export const Select = forwardRef(function Select({ className, children, ...p }, ref) {
  return <select ref={ref} className={cx(inputCls, 'pr-8 cursor-pointer', className)} {...p}>{children}</select>;
});
export const Textarea = forwardRef(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cx(inputCls, 'h-auto py-2.5 resize-none', className)} {...p} />;
});

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', headerless }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!mounted) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' };
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-root fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink/50 sm:backdrop-blur-sm overflow-y-auto"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            className={cx('modal-panel w-full bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl sm:my-8 flex flex-col max-h-[92dvh] sm:max-h-[calc(100dvh-4rem)]', widths[size])}
            initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 32 }}
            transition={{ type: 'spring', stiffness: 460, damping: 38 }}
          >
            <div className="sm:hidden w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 -mb-1 no-print" />
            {!headerless && (
              <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-4 sm:pt-5 pb-4 border-b border-slate-100 no-print">
                <div>
                  <h2 className="text-xl font-bold text-ink">{title}</h2>
                  {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
                </div>
                <IconButton icon={X} label="Close" onClick={onClose} />
              </div>
            )}
            <div className="px-5 sm:px-6 py-5 overflow-y-auto overscroll-contain">{children}</div>
            {footer && <div className="px-5 sm:px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-slate-100 bg-slate-50/60 sm:rounded-b-3xl flex justify-end gap-2.5 flex-wrap no-print">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText = 'Confirm', tone = 'danger', loading }) {
  return (
    <Modal
      open={open} onClose={onClose} size="sm" headerless
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={tone} loading={loading} onClick={onConfirm}>{confirmText}</Button>
      </>}
    >
      <div className="flex gap-4">
        <div className={cx('size-11 shrink-0 rounded-2xl grid place-items-center', tone === 'danger' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600')}>
          <AlertTriangle className="size-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-ink">{title}</h3>
          <div className="text-sm text-slate-500 mt-1 leading-relaxed">{message}</div>
        </div>
      </div>
    </Modal>
  );
}

/* ---------------- Misc ---------------- */
export function Spinner({ className }) {
  return <Loader2 className={cx('size-5 animate-spin text-brand-500', className)} />;
}

export function Skeleton({ className }) { return <div className={cx('skeleton', className)} />; }

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="text-center py-14 px-6">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto size-16 rounded-3xl bg-brand-50 text-brand-500 grid place-items-center mb-4">
        <Icon className="size-7" />
      </motion.div>
      <h3 className="font-bold text-ink text-lg">{title}</h3>
      {text && <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const hues = ['from-indigo-500 to-violet-600', 'from-sky-500 to-indigo-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-rose-500 to-pink-600', 'from-fuchsia-500 to-purple-600'];
export function Avatar({ name, size = 'md', className }) {
  const h = hues[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
  const s = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg' }[size];
  return <div className={cx('rounded-2xl bg-gradient-to-br text-white font-bold grid place-items-center shrink-0 shadow-sm', h, s, className)}>{initials(name)}</div>;
}

export function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(value) || 0, { duration: 0.9, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [value]);
  return <>{n}</>;
}

const statTones = {
  brand: 'from-brand-500 to-brand-700 shadow-brand-600/30',
  green: 'from-emerald-500 to-teal-600 shadow-emerald-600/30',
  amber: 'from-amber-400 to-orange-500 shadow-orange-500/30',
  rose: 'from-rose-500 to-pink-600 shadow-rose-600/30',
  sky: 'from-sky-500 to-blue-600 shadow-sky-600/30',
  slate: 'from-slate-500 to-slate-700 shadow-slate-600/30'
};
export function StatCard({ icon: Icon, label, value, tone = 'brand', delay = 0, note }) {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, type: 'spring', stiffness: 260, damping: 24 }}>
      <Card hover className="p-5 flex items-center gap-4 overflow-hidden relative">
        <div className={cx('size-12 rounded-2xl bg-gradient-to-br text-white grid place-items-center shadow-lg shrink-0', statTones[tone])}>
          <Icon className="size-6" />
        </div>
        <div className="min-w-0">
          <div className="text-3xl font-display font-extrabold text-ink leading-none"><CountUp value={value} /></div>
          <div className="text-[13px] text-slate-500 font-medium mt-1.5 truncate">{label}</div>
          {note && <div className="text-xs text-slate-400">{note}</div>}
        </div>
      </Card>
    </motion.div>
  );
}

export function PageHeader({ title, subtitle, actions, back }) {
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-end justify-between gap-4 flex-wrap mb-6">
      <div>
        {back}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">{title}</h1>
        {subtitle && <p className="text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2.5 flex-wrap">{actions}</div>}
    </motion.div>
  );
}

export function Tabs({ tabs, value, onChange, id = 'tabs' }) {
  return (
    <div className="flex gap-1 p-1.5 bg-white rounded-2xl border border-slate-200/70 w-fit max-w-full overflow-x-auto shadow-sm">
      {tabs.map((t) => (
        <button
          key={t.key} onClick={() => onChange(t.key)}
          className={cx('relative px-4 h-11 sm:h-10 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition cursor-pointer', value === t.key ? 'text-white' : 'text-slate-600 hover:text-brand-700')}
        >
          {value === t.key && (
            <motion.span layoutId={id} className="absolute inset-0 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-md shadow-brand-600/30" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
          )}
          <span className="relative flex items-center gap-2">
            {t.icon && <t.icon className="size-4" />}
            {t.label}
            {t.badge > 0 && <span className={cx('text-[11px] min-w-5 h-5 px-1.5 grid place-items-center rounded-full font-bold', value === t.key ? 'bg-white/25 text-white' : 'bg-rose-500 text-white')}>{t.badge}</span>}
          </span>
        </button>
      ))}
    </div>
  );
}

export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const rise = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 26 } } };
