'use client';

import { useAuth } from '../../contexts/AuthContext';
import { seedDefaultMovements, seedDefaultTemplates } from '../../lib/seed';
import { useState } from 'react';

export default function SeedPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSeed = async (type: 'movements' | 'templates') => {
    if (!user) return;
    setLoading(true);
    setMsg('');
    try {
      if (type === 'movements') {
        await seedDefaultMovements(user.uid);
      } else {
        await seedDefaultTemplates(user.uid);
      }
      setMsg(`${type} seeded successfully!`);
    } catch (e: any) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="p-8 text-center text-text-primary">Please log in first.</div>;

  return (
    <div className="flex flex-col gap-6 py-4 px-4 items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold tracking-tight text-text-primary text-center">Development Data Seeding</h1>
      <p className="text-text-secondary text-center mb-4">Run these utilities to populate your database with initial data structures. Make sure you don't run them frequently if you have customized items.</p>
      
      {msg && <div className="bg-success text-bg-primary font-medium p-4 rounded-xl relative">{msg}</div>}

      <div className="flex flex-col gap-4 w-full max-w-sm">
        <button
          onClick={() => handleSeed('movements')}
          disabled={loading}
          className="rounded-2xl bg-accent px-6 py-4 font-bold text-lg text-text-on-accent shadow-btn active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wide ease-spring"
        >
          Seed Default Movements
        </button>

        <button
          onClick={() => handleSeed('templates')}
          disabled={loading}
          className="rounded-2xl bg-accent-light px-6 py-4 font-bold text-lg text-accent border border-accent/20 active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wide ease-spring"
        >
          Seed Default Templates
        </button>
      </div>
    </div>
  );
}
