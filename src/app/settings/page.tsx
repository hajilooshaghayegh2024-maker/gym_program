'use client';

import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useTheme } from '../../contexts/ThemeContext';
import { getWorkouts } from '../../lib/firestore';
import { LogOut, User, Moon, Sun, Monitor, Scale, Download } from 'lucide-react';
import StaggeredList from '../../components/StaggeredList';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { settings, updateSettings } = useSettings();
  const { theme, setTheme } = useTheme();

  const handleExportData = async () => {
    if (!user) return;
    
    // Fetch all workouts
    const workouts = await getWorkouts(user.uid);
    
    // Generate CSV
    let csvContent = "Date,Movement,Weight,Unit,Reps,Notes\n";
    
    workouts.forEach(workout => {
      workout.entries.forEach(e => {
        // Escape quotes by doubling them, and wrap fields with commas in quotes
        const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;
        
        const row = [
          workout.date,
          escapeCsv(e.movementName),
          e.weight,
          e.unit,
          e.reps,
          escapeCsv(e.notes || '')
        ].join(',');
        
        csvContent += row + '\n';
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const date = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `gym-log-${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-6 py-4">
      <h1 className="text-3xl font-bold tracking-tight mb-2">Settings</h1>

      <StaggeredList>
        {/* Profile */}
        <div className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color p-5">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-accent">
              <User size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">Signed in as</p>
              <p className="font-bold text-text-primary">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-danger/10 px-4 py-3 font-semibold text-danger outline-none active:scale-95 transition-transform"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>

        {/* Appearance */}
        <div className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color p-5">
          <h2 className="mb-4 text-base font-bold uppercase tracking-wider text-text-secondary">Appearance</h2>
          <div className="grid grid-cols-3 gap-2 bg-bg-tertiary p-1.5 rounded-2xl">
            {(['system', 'light', 'dark'] as const).map(t => {
              const active = theme === t;
              return (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold uppercase tracking-widest transition-all
                  ${active ? 'bg-bg-secondary text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}
                >
                  {t === 'system' && <Monitor size={18} />}
                  {t === 'light' && <Sun size={18} />}
                  {t === 'dark' && <Moon size={18} />}
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* Units */}
        <div className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color p-5">
          <h2 className="mb-4 text-base font-bold uppercase tracking-wider text-text-secondary flex items-center gap-2">
            <Scale size={18} /> Weight Unit
          </h2>
          <div className="grid grid-cols-2 gap-2 bg-bg-tertiary p-1.5 rounded-2xl">
            {(['kg', 'lbs'] as const).map(u => {
              const active = settings.unit === u;
              return (
                <button
                  key={u}
                  onClick={() => updateSettings({ unit: u })}
                  className={`flex items-center justify-center rounded-xl py-3 text-sm font-bold uppercase transition-all
                  ${active ? 'bg-bg-secondary text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}
                >
                  {u}
                </button>
              );
            })}
          </div>
        </div>

        {/* Data */}
        <div className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color p-5">
          <h2 className="mb-4 text-base font-bold uppercase tracking-wider text-text-secondary">Data Export</h2>
          <button
            onClick={handleExportData}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-bg-tertiary px-4 py-3.5 font-semibold text-text-primary active:scale-95 transition-transform"
          >
            <Download size={18} />
            Export All Data as CSV
          </button>
        </div>
      </StaggeredList>

      <footer className="mt-8 text-center text-xs font-medium text-text-tertiary mb-6">
        Gym Logger • Built with Next.js & Firebase
      </footer>
    </div>
  );
}
