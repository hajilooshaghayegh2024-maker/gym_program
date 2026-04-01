'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';

const TABS = ['/', '/templates', '/movements', '/history', '/settings'];

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [animationClass, setAnimationClass] = useState('animate-fade-in');
  const prevPathIndex = useRef(TABS.indexOf(pathname));

  useEffect(() => {
    const currentIndex = TABS.indexOf(pathname);
    const prevIndex = prevPathIndex.current;

    if (currentIndex !== -1 && prevIndex !== -1 && currentIndex !== prevIndex) {
      if (currentIndex > prevIndex) {
        setAnimationClass('animate-slide-in-right');
      } else {
        setAnimationClass('animate-slide-in-left');
      }
    } else {
      setAnimationClass('animate-fade-in');
    }

    prevPathIndex.current = currentIndex;
  }, [pathname]);

  if (pathname === '/login') return <>{children}</>;

  return (
    <main 
      key={pathname}
      className={`mx-auto max-w-lg px-4 pb-24 pt-[max(1rem,env(safe-area-inset-top))] flex-1 w-full ${animationClass}`}
    >
      {children}
    </main>
  );
}
