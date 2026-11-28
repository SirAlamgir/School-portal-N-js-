'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Users, School, ClipboardList, Bell, LogOut, GraduationCap, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import NotificationBell from '@/components/NotificationBell';
import { Avatar, cx } from '@/components/ui';

const nav = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/teachers', label: 'Teachers', icon: Users },
    { to: '/admin/classes', label: 'Classes & Subjects', icon: School },
    { to: '/notifications', label: 'Alerts', icon: Bell }
  ],
  teacher: [
    { to: '/teacher', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/teacher/result', label: 'Result Making', icon: ClipboardList },
    { to: '/notifications', label: 'Notifications', icon: Bell }
  ]
};

function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const items = nav[user.role];
  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-ink via-ink-2 to-[#1d1b63] text-white relative overflow-hidden">
      <div className="absolute -top-20 -left-16 size-64 rounded-full bg-brand-500/25 blur-3xl animate-float-b" />
      <div className="absolute bottom-10 -right-20 size-64 rounded-full bg-fuchsia-500/15 blur-3xl animate-float-a" />

      <div className="relative px-6 pt-7 pb-6 flex items-center gap-3">
        <div className="size-11 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 grid place-items-center shadow-lg shadow-brand-600/40"><GraduationCap className="size-6" /></div>
        <div className="leading-tight">
          <div className="font-display font-extrabold text-lg">ResultPro</div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">{user.role === 'admin' ? 'Admin panel' : 'Teacher portal'}</div>
        </div>
      </div>

      <nav className="relative flex-1 px-4 space-y-1.5 mt-2">
        {items.map((it) => (
          <Link key={it.to} href={it.to} onClick={onNavigate} className="block relative">
            {(() => { const isActive = it.end ? pathname === it.to : pathname.startsWith(it.to); return (
              <div className={cx('relative flex items-center gap-3 px-4 h-12 rounded-xl text-[15px] font-semibold transition', isActive ? 'text-white' : 'text-white/60 hover:text-white hover:bg-white/5')}>
                {isActive && <motion.div layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/90 to-brand-600/60 shadow-lg shadow-brand-600/30 border border-white/10" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <it.icon className="size-5 relative" />
                <span className="relative">{it.label}</span>
              </div>
            ); })()}
          </Link>
        ))}
      </nav>

      <div className="relative p-4">
        <div className="rounded-2xl bg-white/8 border border-white/10 p-3.5 flex items-center gap-3">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-sm truncate">{user.name}</div>
            <div className="text-xs text-white/50 truncate">{user.email}</div>
          </div>
          <button onClick={logout} title="Log out" aria-label="Log out" className="size-9 rounded-xl grid place-items-center text-white/60 hover:text-white hover:bg-rose-500/80 transition cursor-pointer">
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Layout({ children }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:pl-72">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-72 z-30"><Sidebar /></aside>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="lg:hidden fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm" />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="lg:hidden fixed inset-y-0 left-0 w-72 z-50">
              <Sidebar onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <header className="sticky top-0 z-20 glass border-b border-slate-200/60 no-print">
        <div className="h-16 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(!open)} className="lg:hidden size-10 rounded-xl grid place-items-center hover:bg-slate-100 cursor-pointer" aria-label="Menu">
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
            <div className="hidden sm:block">
              <div className="text-xs text-slate-400 font-medium">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
              <div className="text-sm font-bold text-ink">Hello, {user.name.split(' ')[0]} 👋</div>
            </div>
          </div>
          <NotificationBell />
        </div>
      </header>

      <main className="px-4 sm:px-8 py-8 max-w-[1500px] mx-auto">
        <motion.div key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
          {children}
        </motion.div>
      </main>
    </div>
  );
}
