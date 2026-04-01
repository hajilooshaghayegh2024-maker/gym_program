'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, ClipboardList, Dumbbell, BarChart2, Settings } from 'lucide-react';

const TABS = [
  { href: '/', label: 'Workout', icon: Activity },
  { href: '/templates', label: 'Templates', icon: ClipboardList },
  { href: '/movements', label: 'Movements', icon: Dumbbell },
  { href: '/history', label: 'History', icon: BarChart2 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  if (pathname === '/login') return null;

  return (
    <nav className="fixed bottom-0 z-50 w-full bg-glass-bg backdrop-blur-xl border-t border-glass-border">
      <div className="mx-auto flex max-w-lg items-center justify-between px-2 h-16 mb-[env(safe-area-inset-bottom)]">
        {TABS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center justify-center space-y-1 transition duration-150 active:scale-90 ${
                isActive 
                  ? 'text-accent scale-105 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]' 
                  : 'text-text-tertiary hover:text-accent/70'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {label}
              </span>
              <div 
                className={`h-1 w-1 rounded-full bg-accent transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
