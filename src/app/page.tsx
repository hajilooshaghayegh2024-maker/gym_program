'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { WorkoutEntry, Workout, Movement } from '../types';
import { getMovements, getWorkouts, addEntriesToWorkout, updateWorkoutEntries } from '../lib/firestore';
import WorkoutForm from '../components/WorkoutForm';
import WorkoutList from '../components/WorkoutList';
import { SkeletonList } from '../components/Skeleton';
import { CheckCircle2 } from 'lucide-react';

export default function Home() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [todayWorkout, setTodayWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [finishTaps, setFinishTaps] = useState(0);
  const [showUndoToast, setShowUndoToast] = useState(false);
  const [deletedEntries, setDeletedEntries] = useState<WorkoutEntry[] | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const finishTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize data
  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setLoading(true);
      const [movs, workouts] = await Promise.all([
        getMovements(user.uid),
        getWorkouts(user.uid)
      ]);
      setMovements(movs);

      const dateStr = new Date().toISOString().split('T')[0];
      const today = workouts.find(w => w.date === dateStr);
      setTodayWorkout(today || null);
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handleLogSet = async (movementName: string, reps: number, weight: number) => {
    if (!user) return;
    const newEntry: WorkoutEntry = {
      id: Date.now().toString(),
      movementName,
      reps,
      weight,
      unit: settings.unit,
      notes: '',
      createdAt: Date.now()
    };

    const dateStr = new Date().toISOString().split('T')[0];
    const updatedEntries = todayWorkout ? [...todayWorkout.entries, newEntry] : [newEntry];
    const fakeId = todayWorkout?.id || `workout-${Date.now()}`;

    // Optimistic UI updates
    setTodayWorkout({
      id: fakeId,
      date: dateStr,
      entries: updatedEntries,
      createdAt: todayWorkout ? todayWorkout.createdAt : Date.now(),
      completed: false
    });

    // Write to Firestore background layer (assuming standard workflow logic)
    await addEntriesToWorkout(user.uid, fakeId, [newEntry], dateStr);
  };

  const handleDeleteEntry = async (id: string) => {
    if (!user || !todayWorkout) return;
    const newEntries = todayWorkout.entries.filter(e => e.id !== id);
    setTodayWorkout({ ...todayWorkout, entries: newEntries });
    await updateWorkoutEntries(user.uid, todayWorkout.id, newEntries);
  };

  const handleDuplicateEntry = async (entry: WorkoutEntry) => {
    await handleLogSet(entry.movementName, entry.reps, entry.weight);
  };

  const handleDeleteMovement = async (movementName: string) => {
    if (!user || !todayWorkout) return;
    
    // Support undo
    const toDelete = todayWorkout.entries.filter(e => e.movementName === movementName);
    const retained = todayWorkout.entries.filter(e => e.movementName !== movementName);
    
    setDeletedEntries(toDelete);
    setShowUndoToast(true);
    setTimeout(() => setShowUndoToast(false), 5000);

    setTodayWorkout({ ...todayWorkout, entries: retained });
    await updateWorkoutEntries(user.uid, todayWorkout.id, retained);
  };

  const handleUndoDelete = async () => {
    if (!user || !todayWorkout || !deletedEntries) return;
    const updated = [...todayWorkout.entries, ...deletedEntries].sort((a,b) => a.createdAt - b.createdAt);
    setTodayWorkout({ ...todayWorkout, entries: updated });
    await updateWorkoutEntries(user.uid, todayWorkout.id, updated);
    setShowUndoToast(false);
    setDeletedEntries(null);
  };

  const handleEditEntry = async (id: string, updates: Partial<WorkoutEntry>) => {
    if (!user || !todayWorkout) return;
    const updatedEntries = todayWorkout.entries.map(e => (e.id === id ? { ...e, ...updates } : e));
    setTodayWorkout({ ...todayWorkout, entries: updatedEntries });
    await updateWorkoutEntries(user.uid, todayWorkout.id, updatedEntries);
  };

  const handleFinishWorkout = () => {
    if (finishTaps === 0) {
      setFinishTaps(1);
      if (finishTimeoutRef.current) clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = setTimeout(() => {
        setFinishTaps(0);
      }, 3000);
      return;
    }

    if (!todayWorkout) return;
    const vol = todayWorkout.entries.reduce((sum, e) => sum + (e.weight * e.reps), 0);
    const sets = todayWorkout.entries.length;

    // Finished
    setFinishTaps(0);
    setSuccessToast(`Workout completed! ${sets} sets • ${vol} ${settings.unit}`);
    // Clear state
    setTodayWorkout(null);
    
    setTimeout(() => {
      setSuccessToast(null);
    }, 4000);
  };

  if (loading) return <div className="p-4"><SkeletonList count={2} /></div>;

  const lastLogged = todayWorkout && todayWorkout.entries.length > 0 
    ? todayWorkout.entries[todayWorkout.entries.length - 1] 
    : undefined;

  const totalVolume = todayWorkout?.entries.reduce((sum, e) => sum + (e.weight * e.reps), 0) || 0;

  return (
    <div className="flex flex-col gap-6 relative min-h-[calc(100vh-140px)] py-4">
      {successToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-success/10 text-success border border-success/20 px-6 py-3 shadow-lg animate-fade-in font-bold text-sm tracking-wide w-max max-w-[90vw]">
          <CheckCircle2 size={18} />
          {successToast}
        </div>
      )}

      {showUndoToast && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-4 rounded-full bg-bg-secondary px-6 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.15)] border border-border-color animate-fade-in text-sm font-medium">
          <span>Deleted sets</span>
          <button onClick={handleUndoDelete} className="text-accent font-bold uppercase tracking-wider text-xs">Undo</button>
        </div>
      )}

      <header className="py-2">
        <h1 className="text-3xl font-bold tracking-tight mb-1">Today's Workout</h1>
        <p className="text-text-secondary font-medium">
          {todayWorkout ? `${todayWorkout.entries.length} sets • ${totalVolume} ${settings.unit}` : 'Ready to crush it?'}
        </p>
      </header>

      <WorkoutForm 
        movements={movements} 
        onLogSet={handleLogSet} 
        lastLogged={lastLogged} 
      />

      {todayWorkout && todayWorkout.entries.length > 0 && (
        <>
          <WorkoutList 
            entries={todayWorkout.entries} 
            onDeleteEntry={handleDeleteEntry}
            onDeleteMovement={handleDeleteMovement}
            onDuplicateEntry={handleDuplicateEntry}
            onEditEntry={handleEditEntry}
          />

          <div className="mt-8 pt-4 pb-4">
            <button
              onClick={handleFinishWorkout}
              className={`w-full rounded-2xl py-4 font-bold text-lg text-text-on-accent transition-all duration-300 card-depth active:scale-95 ease-spring
                ${finishTaps === 1 ? 'bg-warning text-bg-primary' : 'bg-success'}
              `}
            >
              {finishTaps === 1 ? 'Tap again to confirm' : 'Finish Workout'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
