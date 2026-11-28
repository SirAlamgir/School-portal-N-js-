'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Users, School, ClipboardList, Bell, LogOut, GraduationCap, UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import NotificationBell, { NotificationsProvider, useNotifications } from '@/components/NotificationBell';
import { Avatar, cx } from '@/components/ui';

const nav = {
  admin: [
    { to: '/admin', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
    { to: '/admin/teachers', label: 'Teachers', short: 'Teachers', icon: Users },
    { to: '/admin/classes', label: 'Classes & Subjects', short: 'Classes', icon: School },
    { to: '/notifications', label: 'Alerts', short: 'Alerts', icon: Bell, badge: true }
  ],
  teacher: [
    { to: '/teacher', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
    { to: '/teacher/result', label: 'Result Making', short: 'Results', icon: ClipboardList },
    { to: '/notifications', label: 'Notifications', short: 'Alerts', icon: Bell, badge: true }
  ]
};

const isActive = (it, path) => (it.end ? path === it.to : path === it.to || path.startsWith(it.to + '/'));

/* Thin top progress bar: gives instant feedback the moment any link is tapped */
function NavProgress() {
  const pathname = usePathname();
  const [w, setW] = useState(0);
  const timer = useRef();

  useEffect(() => {
    clearInterval(timer.current);
    setW((cur) => (cur > 0 ? 100 : 0));
    const t = setTimeout(() => setW(0), 260);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href]');
      const href = a?.getAttribute('href');
      if (!a || a.target === '_blank' || !href || !href.startsWith('/') || href.split('?')[0] === pathname) return;
      setW(12);
      clearInterval(timer.current);
      timer.current = setInterval(() => setW((x) => (x < 88 ? x + (90 - x) * 0.14 : x)), 180);
    };
    document.addEventListener('click', onClick);
    return () => { document.removeEventListener('click', onClick); clearInterval(timer.current); };
  }, [pathname]);

  return (
    <div className="fixed top-0 inset-x-0 h-[3px] z-[70] pointer-events-none no-print">
      <div className="h-full bg-gradient-to-r from-brand-400 via-fuchsia-400 to-amber-300 rounded-r-full" style={{ width: `${w}%`, opacity: w > 0 && w < 100 ? 1 : w === 100 ? 0.9 : 0, transition: w === 0 ? 'none' : 'width .25s ease, opacity .3s' }} />
    </div>
  );
}

function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const { unread } = useNotifications();
  const [pending, setPending] = useState(null);
  useEffect(() => setPending(null), [pathname]);
  const current = pending || pathname;

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-ink via-ink-2 to-[#1d1b63] text-white relative overflow-hidden">
      <div className="absolute -top-20 -left-16 size-64 rounded-full bg-brand-500/25 blur-3xl animate-float-b" />
      <div className="absolute bottom-10 -right-20 size-64 rounded-full bg-fuchsia-500/15 blur-3xl animate-float-a" />

      <div className="relative px-4 lg:px-6 pt-7 pb-6 flex items-center justify-center lg:justify-start gap-3">
        <div className="size-11 shrink-0 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 grid place-items-center shadow-lg shadow-brand-600/40"><GraduationCap className="size-6" /></div>
        <div className="leading-tight hidden lg:block">
          <div className="font-display font-extrabold text-lg">ResultPro</div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-white/50">{user.role === 'admin' ? 'Admin panel' : 'Teacher portal'}</div>
        </div>
      </div>

      <nav className="relative flex-1 px-3 lg:px-4 space-y-1.5 mt-2">
        {nav[user.role].map((it) => {
          const active = isActive(it, current);
          return (
            <Link key={it.to} href={it.to} title={it.label} onClick={() => setPending(it.to)} className="block relative">
              <div className={cx('relative flex items-center justify-center lg:justify-start gap-3 px-0 lg:px-4 h-12 rounded-xl text-[15px] font-semibold transition', active ? 'text-white' : 'text-white/60 hover:text-white hover:bg-white/5')}>
                {active && <motion.div layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/90 to-brand-600/60 shadow-lg shadow-brand-600/30 border border-white/10" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <span className="relative"><it.icon className="size-5" />{it.badge && unread > 0 && <span className="lg:hidden absolute -top-1.5 -right-2 size-2.5 rounded-full bg-rose-500" />}</span>
                <span className="relative hidden lg:inline">{it.label}</span>
                {it.badge && unread > 0 && <span className="relative ml-auto hidden lg:grid min-w-5 h-5 px-1.5 place-items-center rounded-full bg-rose-500 text-[11px] font-bold">{unread}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="relative p-3 lg:p-4">
        <div className="rounded-2xl bg-white/8 border border-white/10 p-2.5 lg:p-3.5 flex flex-col lg:flex-row items-center gap-2 lg:gap-3">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1 hidden lg:block">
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

/* Mobile app-style tab bar */
function BottomNav() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const { unread } = useNotifications();
  const [pending, setPending] = useState(null);
  const [sheet, setSheet] = useState(false);
  useEffect(() => { setPending(null); setSheet(false); }, [pathname]);
  const current = pending || pathname;

  return (
    <>
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 shadow-[0_-8px_24px_-12px_rgba(20,26,74,.25)] pb-[env(safe-area-inset-bottom)] no-print">
        <div className="flex">
          {nav[user.role].map((it) => {
            const active = isActive(it, current);
            return (
              <Link key={it.to} href={it.to} onClick={() => setPending(it.to)} className="flex-1 flex flex-col items-center gap-0.5 pt-2 pb-1.5 active:scale-90 transition-transform select-none">
                <span className={cx('relative h-8 w-14 grid place-items-center rounded-2xl transition-colors', active ? 'text-brand-700' : 'text-slate-400')}>
                  {active && <motion.span layoutId="bottom-pill" className="absolute inset-0 rounded-2xl bg-brand-100" transition={{ type: 'spring', stiffness: 520, damping: 38 }} />}
                  <it.icon className="size-[22px] relative" />
                  {it.badge && unread > 0 && <span className="absolute top-0 right-2 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold grid place-items-center ring-2 ring-white">{unread > 9 ? '9+' : unread}</span>}
                </span>
                <span className={cx('text-[11px] font-semibold', active ? 'text-brand-700' : 'text-slate-400')}>{it.short}</span>
              </Link>
            );
          })}
          <button onClick={() => setSheet(true)} className="flex-1 flex flex-col items-center gap-0.5 pt-2 pb-1.5 active:scale-90 transition-transform cursor-pointer">
            <span className="h-8 w-14 grid place-items-center text-slate-400"><UserRound className="size-[22px]" /></span>
            <span className="text-[11px] font-semibold text-slate-400">Account</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {sheet && (
          <motion.div className="md:hidden fixed inset-0 z-50 bg-ink/50 flex items-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)}>
            <motion.div className="w-full bg-white rounded-t-3xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 420, damping: 38 }} onClick={(e) => e.stopPropagation()}>
              <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-5" />
              <div className="flex items-center gap-3 mb-5">
                <Avatar name={user.name} size="lg" />
                <div className="min-w-0">
                  <div className="font-bold text-ink text-lg truncate">{user.name}</div>
                  <div className="text-sm text-slate-500 truncate">{user.email}</div>
                  <div className="text-xs text-brand-600 font-semibold capitalize mt-0.5">{user.role}</div>
                </div>
              </div>
              <button onClick={logout} className="w-full h-12 rounded-xl bg-rose-50 text-rose-600 font-semibold flex items-center justify-center gap-2 active:scale-[.98] transition cursor-pointer"><LogOut className="size-4" /> Log out</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Shell({ children }) {
  const { user } = useAuth();
  const pathname = usePathname();

  return (
    <div className="min-h-dvh md:pl-20 lg:pl-72">
      <NavProgress />
      <aside className="hidden md:block fixed inset-y-0 left-0 w-20 lg:w-72 z-30"><Sidebar /></aside>
      <BottomNav />

      <header className="sticky top-0 z-20 bg-white sm:glass border-b border-slate-200/60 no-print pt-[env(safe-area-inset-top)]">
        <div className="h-14 sm:h-16 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="md:hidden size-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center shadow-md shadow-brand-600/30"><GraduationCap className="size-5" /></div>
            <div>
              <div className="hidden sm:block text-xs text-slate-400 font-medium">{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
              <div className="text-sm font-bold text-ink">Hello, {user.name.split(' ')[0]} 👋</div>
            </div>
          </div>
          <NotificationBell />
        </div>
      </header>

      <main className="px-4 sm:px-8 py-5 sm:py-8 pb-28 md:pb-8 max-w-[1500px] mx-auto">
        <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
          {children}
        </motion.div>
      </main>
    </div>
  );
}

export default function Layout({ children }) {
  return <NotificationsProvider><Shell>{children}</Shell></NotificationsProvider>;
}
