'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      router.push('/');
    }
  }, [user, router]);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await login();
      // Auth context redirect handled via state change and useEffect above
    } catch (e: any) {
      setError(e.message || 'An error occurred during sign in');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 bg-bg-secondary">
      <div className="card-depth w-full max-w-sm rounded-[24px] bg-bg-primary p-8 text-center border border-border-color">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-light text-accent">
          {/* Gym Log icon placeholder (dumbbell like) */}
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 12.5-5-5"/><path d="m6 10-1.5 1.5a2.12 2.12 0 0 0 0 3l1.5 1.5"/><path d="m18 14 1.5-1.5a2.12 2.12 0 0 0 0-3L18 10"/><path d="m5 11-2 2a2.83 2.83 0 0 0 0 4l2 2a2.83 2.83 0 0 0 4 0l2-2"/><path d="m19 13 2-2a2.83 2.83 0 0 0 0-4l-2-2a2.83 2.83 0 0 0-4 0l-2 2"/></svg>
        </div>
        
        <h1 className="mb-2 text-2xl font-bold tracking-tight text-text-primary">Gym Logger</h1>
        <p className="mb-8 text-sm text-text-secondary">Minimal, fast, mobile-first workout tracking.</p>

        {error && (
          <div className="mb-6 rounded-xl bg-danger/10 p-4 text-sm text-danger">
            <p className="font-medium">{error}</p>
            <button className="mt-2 text-xs font-bold uppercase tracking-wider underline opacity-80 hover:opacity-100" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center space-x-3 rounded-2xl bg-bg-secondary px-4 py-4 font-medium border border-border-color card-depth hover:bg-bg-tertiary active:scale-95 disabled:opacity-70 disabled:active:scale-100 transition-transform duration-150 relative text-[15px] overflow-hidden group"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-text-tertiary border-t-accent"></div>
          ) : (
            <>
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
