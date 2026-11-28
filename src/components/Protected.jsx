'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Layout from '@/components/Layout';
import { Spinner } from '@/components/ui';

export default function Protected({ role, children }) {
  const { user, booting } = useAuth();
  const router = useRouter();
  const wrongRole = Boolean(user && role && user.role !== role);

  useEffect(() => {
    if (booting) return;
    if (!user) router.replace('/login');
    else if (wrongRole) router.replace(user.role === 'admin' ? '/admin' : '/teacher');
  }, [booting, user, wrongRole, router]);

  if (booting || !user || wrongRole) {
    return <div className="min-h-screen grid place-items-center"><Spinner className="size-8" /></div>;
  }
  return <Layout>{children}</Layout>;
}
