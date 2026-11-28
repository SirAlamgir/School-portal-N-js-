'use client';

import { useState } from 'react';
import { cx } from '@/components/ui';

/**
 * Marks box. Accepts ONLY a number (up to `max`, max 2 decimals) or the letter A / a (absent).
 * Any other keystroke is ignored.
 */
export default function MarkInput({ value, onChange, max, cell, onEnter, disabled }) {
  const [bump, setBump] = useState(0);
  const handle = (e) => {
    let v = e.target.value.trim();
    if (value === 'A' && v.length > 1) v = v.replace(/^[aA]/, '');
    if (v === '') return onChange('');
    if (/^[aA]$/.test(v)) return onChange('A');
    if (/^\d{0,4}(\.\d{0,2})?$/.test(v)) return onChange(v);
    setBump((b) => b + 1); // rejected character -> small shake
  };
  const over = value !== '' && value !== 'A' && Number(value) > max;
  const absent = value === 'A';

  return (
    <div key={bump} className={cx(bump > 0 && 'animate-shake', 'inline-flex items-center gap-1.5')}>
      <input
        value={value} onChange={handle} disabled={disabled}
        inputMode="decimal" autoComplete="off" placeholder="–" data-cell={cell}
        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), onEnter?.())}
        onFocus={(e) => e.target.select()}
        title={over ? `Cannot be more than ${max}` : `Number up to ${max}, or A for absent`}
        className={cx(
          'mark-input w-[4.5rem] sm:w-20 h-11 sm:h-10 text-center rounded-xl border font-bold text-sm outline-none transition disabled:bg-slate-50 disabled:text-slate-400',
          over ? 'border-rose-400 bg-rose-50 text-rose-700 focus:ring-4 focus:ring-rose-100'
            : absent ? 'border-amber-300 bg-amber-50 text-amber-700 focus:ring-4 focus:ring-amber-100'
              : 'border-slate-200 bg-white text-ink focus:border-brand-400 focus:ring-4 focus:ring-brand-100'
        )}
      />
      <span className="text-xs text-slate-400 font-medium w-9">/ {max}</span>
    </div>
  );
}
