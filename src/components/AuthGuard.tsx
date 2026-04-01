'use client';

import { useAuth } from '../contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-bg-primary">
        <div className="h-8 w-8 animate-pulse-ring rounded-full bg-accent"></div>
      </div>
    );
  }

  // If not logged in and not on login page, don't render children (redirecting)
  if (!user && pathname !== '/login') {
    return null;
  }

  return <>{children}</>;
}
