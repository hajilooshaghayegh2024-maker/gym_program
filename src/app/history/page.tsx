'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getWorkouts, updateWorkoutEntries } from '../../lib/firestore';
import { Workout, WorkoutEntry } from '../../types';
import StaggeredList from '../../components/StaggeredList';
import { SkeletonList } from '../../components/Skeleton';
import WorkoutList from '../../components/WorkoutList';
import ConfirmationModal from '../../components/ConfirmationModal';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

export default function HistoryPage() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const closeModal = () => setModalState(prev => ({ ...prev, isOpen: false }));

  useEffect(() => {
    if (!user) return;
    getWorkouts(user.uid).then(data => {
      setWorkouts(data);
      setLoading(false);
    });
  }, [user]);

  const toggleExpand = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDeleteEntry = async (workoutId: string, entryId: string) => {
    if (!user) return;
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    // Delete single entry is immediate per spec: 
    // "Delete individual sets: immediate (if last set, removes workout)"
    const newEntries = workout.entries.filter(e => e.id !== entryId);
    
    if (newEntries.length === 0) {
      setWorkouts(prev => prev.filter(w => w.id !== workoutId));
      await updateWorkoutEntries(user.uid, workoutId, []);
    } else {
      setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, entries: newEntries } : w));
      await updateWorkoutEntries(user.uid, workoutId, newEntries);
    }
  };

  const handleDeleteMovement = (workoutId: string, movementName: string) => {
    if (!user) return;
    setModalState({
      isOpen: true,
      title: 'Delete Movement',
      message: `Are you sure you want to delete all sets for ${movementName}?`,
      onConfirm: async () => {
        const workout = workouts.find(w => w.id === workoutId);
        if (!workout) return;
        const newEntries = workout.entries.filter(e => e.movementName !== movementName);
        
        if (newEntries.length === 0) {
          setWorkouts(prev => prev.filter(w => w.id !== workoutId));
          await updateWorkoutEntries(user.uid, workoutId, []);
        } else {
          setWorkouts(prev => prev.map(w => w.id === workoutId ? { ...w, entries: newEntries } : w));
          await updateWorkoutEntries(user.uid, workoutId, newEntries);
        }
        closeModal();
      }
    });
  };

  const handleDeleteWorkout = async (workoutId: string) => {
    if (!user) return;
    setModalState({
      isOpen: true,
      title: 'Delete Workout',
      message: 'Delete entire workout? This cannot be undone.',
      onConfirm: async () => {
        setWorkouts(prev => prev.filter(w => w.id !== workoutId));
        await updateWorkoutEntries(user.uid, workoutId, []);
        closeModal();
      }
    });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(d);
  };

  return (
    <>
      <div className="flex flex-col gap-6 py-4">
        <h1 className="text-3xl font-bold tracking-tight">History</h1>

        {loading ? (
          <SkeletonList count={3} />
        ) : workouts.length === 0 ? (
          <div className="py-12 text-center text-text-tertiary">No workouts recorded yet.</div>
        ) : (
          <StaggeredList>
            {workouts.map(workout => (
              <div key={workout.id} className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color">
                
                {/* Header */}
                <button 
                  onClick={() => toggleExpand(workout.id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left active:bg-bg-tertiary transition-colors"
                >
                  <div>
                    <h2 className="text-lg font-bold text-text-primary mb-1">{formatDate(workout.date)}</h2>
                    <div className="flex flex-wrap gap-2 text-xs text-text-secondary">
                      <span className="font-semibold">{workout.entries.length} sets</span>
                      <span className="opacity-50">•</span>
                      <span className="truncate max-w-[200px]">
                        {Array.from(new Set(workout.entries.map(e => e.movementName))).join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {expanded[workout.id] ? <ChevronUp size={24} className="text-text-tertiary" /> : <ChevronDown size={24} className="text-text-tertiary" />}
                  </div>
                </button>

                {/* Workout details when expanded */}
                {expanded[workout.id] && (
                  <div className="bg-bg-primary px-3 py-4 border-t border-border-color">
                    <div className="flex justify-end mb-4 pr-2">
                      <button 
                        onClick={() => handleDeleteWorkout(workout.id)}
                        className="flex bg-danger/10 text-danger text-sm font-bold uppercase tracking-wider py-2 px-4 rounded-xl items-center gap-2"
                      >
                        <Trash2 size={16} /> Delete Workout
                      </button>
                    </div>
                    <WorkoutList 
                      entries={workout.entries}
                      onDeleteEntry={(id) => handleDeleteEntry(workout.id, id)}
                      onDeleteMovement={(name) => handleDeleteMovement(workout.id, name)}
                      onDuplicateEntry={async (entry) => {
                        if (!user) return;
                        const newEntry = { ...entry, id: Date.now().toString(), createdAt: Date.now() };
                        const newEntries = [...workout.entries, newEntry];
                        setWorkouts(prev => prev.map(w => w.id === workout.id ? { ...w, entries: newEntries } : w));
                        await updateWorkoutEntries(user.uid, workout.id, newEntries);
                      }}
                      onEditEntry={async (id, updates) => {
                        if (!user) return;
                        const newEntries = workout.entries.map(e => e.id === id ? { ...e, ...updates } : e);
                        setWorkouts(prev => prev.map(w => w.id === workout.id ? { ...w, entries: newEntries } : w));
                        await updateWorkoutEntries(user.uid, workout.id, newEntries);
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </StaggeredList>
        )}
      </div>

      <ConfirmationModal
        isOpen={modalState.isOpen}
        title={modalState.title}
        message={modalState.message}
        onConfirm={modalState.onConfirm}
        onCancel={closeModal}
      />
    </>
  );
}
