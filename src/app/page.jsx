'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Spinner } from '@/components/ui';

export default function Home() {
  const { user, booting } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (booting) return;
    router.replace(!user ? '/login' : user.role === 'admin' ? '/admin' : '/teacher');
  }, [booting, user, router]);
  return <div className="min-h-screen grid place-items-center"><Spinner className="size-8" /></div>;
}
