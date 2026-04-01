'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Template, Movement, Workout, TemplateEntry } from '../../types';
import { getTemplates, getMovements, deleteTemplate, addEntriesToWorkout, addTemplate, getWorkouts, updateTemplate } from '../../lib/firestore';
import StaggeredList from '../../components/StaggeredList';
import { SkeletonList } from '../../components/Skeleton';
import TemplateEditor from '../../components/TemplateEditor';
import { useRouter } from 'next/navigation';
import { Play, Pencil, Trash2, CheckCircle2, Plus, ChevronUp, ChevronDown } from 'lucide-react';

export default function TemplatesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [todayWorkout, setTodayWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Loading state per template ID
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Editor state
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([getTemplates(user.uid), getMovements(user.uid), getWorkouts(user.uid)]).then(([tempData, movData, workoutsData]) => {
      setTemplates(tempData.sort((a, b) => a.order - b.order));
      setMovements(movData);
      
      const dateStr = new Date().toISOString().split('T')[0];
      const today = workoutsData.find(w => w.date === dateStr);
      setTodayWorkout(today || null);
      
      setLoading(false);
    });
  }, [user]);

  const handleLoad = async (tmpl: Template) => {
    if (!user) return;
    setLoadingId(tmpl.id);
    
    // Add entries to today's workout
    const dateStr = new Date().toISOString().split('T')[0];
    
    // Auto-sync: Fetch all workouts to find latest values
    const workouts = await getWorkouts(user.uid);
    const latestValues: Record<string, { reps: number; weight: number }> = {};
    
    workouts.forEach(w => {
      w.entries.forEach(e => {
        if (!latestValues[e.movementName]) {
          latestValues[e.movementName] = { reps: e.reps, weight: e.weight };
        }
      });
    });

    const newEntries = tmpl.entries.map((e, idx) => {
      const sync = latestValues[e.movementName];
      return {
        id: `${Date.now()}-${idx}`,
        movementName: e.movementName,
        reps: sync ? sync.reps : e.reps,
        weight: sync ? sync.weight : e.weight,
        unit: e.unit,
        notes: '',
        createdAt: Date.now() + idx
      };
    });

    await new Promise(r => setTimeout(r, 600)); 
    await addEntriesToWorkout(user.uid, dateStr, newEntries, dateStr);
    
    setLoadingId('done');
    setTimeout(() => {
      router.push('/');
    }, 1000);
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    setTemplates(prev => prev.filter(t => t.id !== id));
    await deleteTemplate(user.uid, id);
  };

  const handleSaveTemplate = async (name: string, entries: TemplateEntry[]) => {
    if (!user) return;

    if (editingTemplate) {
      // Update existing
      const updated = { ...editingTemplate, name, entries };
      setTemplates(prev => prev.map(t => t.id === updated.id ? updated : t));
      await updateTemplate(user.uid, updated.id, { name, entries });
      setEditingTemplate(null);
    } else {
      // Create new
      const order = templates.length > 0 ? templates[templates.length - 1].order + 1 : 0;
      const newTemplate = {
        name,
        entries,
        createdAt: Date.now(),
        order
      };
      
      const tempId = `template-${Date.now()}`;
      setTemplates(prev => [...prev, { id: tempId, ...newTemplate }]);
      await addTemplate(user.uid, { ...newTemplate });
      setIsCreatingNew(false);
    }
  };

  const handleSaveCurrentWorkout = () => {
    if (!todayWorkout || todayWorkout.entries.length === 0) return;
    
    const newEntries = todayWorkout.entries.map(e => ({
      movementName: e.movementName,
      reps: e.reps,
      weight: e.weight,
      unit: e.unit
    }));
    
    setEditingTemplate({
      id: '',
      name: `Workout - ${new Date().toLocaleDateString()}`,
      entries: newEntries,
      createdAt: 0,
      order: 0
    });
    setIsCreatingNew(true);
  };

  // Reorder template logic
  const handleMoveTemplate = async (index: number, direction: 'up' | 'down') => {
    if (!user) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === templates.length - 1) return;

    const newTemplates = [...templates];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    // Swap ordering numbers
    const currentItem = newTemplates[index];
    const targetItem = newTemplates[targetIndex];

    const tempOrder = currentItem.order;
    currentItem.order = targetItem.order;
    targetItem.order = tempOrder;

    // Swap positions in array
    newTemplates[index] = targetItem;
    newTemplates[targetIndex] = currentItem;

    // Optimistic UI update
    setTemplates(newTemplates);

    // Background DB save
    await Promise.all([
      updateTemplate(user.uid, currentItem.id, { order: currentItem.order }),
      updateTemplate(user.uid, targetItem.id, { order: targetItem.order })
    ]);
  };

  if (loading) return <div className="p-4"><SkeletonList count={4} /></div>;

  if (editingTemplate || isCreatingNew) {
    const defaultName = editingTemplate ? editingTemplate.name : isCreatingNew && todayWorkout ? `Workout - ${new Date().toLocaleDateString()}` : '';
    const defaultEntries = editingTemplate ? editingTemplate.entries : isCreatingNew && todayWorkout ? todayWorkout.entries.map(e => ({ movementName: e.movementName, reps: e.reps, weight: e.weight, unit: e.unit })) : [];
    
    return (
      <TemplateEditor 
        initialName={defaultName}
        initialEntries={defaultEntries}
        movements={movements}
        onSave={handleSaveTemplate}
        onCancel={() => {
          setEditingTemplate(null);
          setIsCreatingNew(false);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
        <button
          onClick={() => setIsCreatingNew(true)}
          className="bg-bg-tertiary text-text-primary p-2 rounded-xl active:scale-90 transition-transform shadow-btn"
        >
          <Plus size={24} />
        </button>
      </div>

      {todayWorkout && todayWorkout.entries.length > 0 && (
        <button
          onClick={handleSaveCurrentWorkout}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent-light px-5 py-3.5 font-bold text-accent shadow-sm active:scale-95 transition-all text-sm uppercase tracking-wider ease-spring border border-accent/20"
        >
          <Plus size={18} />
          Save Current Workout As Template
        </button>
      )}

      {templates.length === 0 ? (
        <div className="py-12 text-center text-text-tertiary">No templates found. Create one to get started.</div>
      ) : (
        <StaggeredList>
          {templates.map((tmpl, idx) => (
            <div key={tmpl.id} className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color p-5 group flex flex-col gap-4">
              <h2 className="text-xl font-bold text-text-primary">{tmpl.name}</h2>
              
              <div className="flex flex-wrap gap-2 text-sm text-text-secondary font-medium">
                {tmpl.entries.slice(0, 3).map((e, eIdx) => (
                  <span key={eIdx} className="bg-bg-tertiary px-2 py-1 rounded border border-border-color">{e.movementName} {e.reps}×{e.weight}</span>
                ))}
                {tmpl.entries.length > 3 && <span className="bg-bg-tertiary px-2 py-1 rounded border border-border-color">+{tmpl.entries.length - 3} more</span>}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border-color gap-1">
                <button 
                  onClick={() => handleLoad(tmpl)}
                  disabled={loadingId !== null}
                  className="flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 font-bold text-text-on-accent shadow-btn active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wide ease-spring flex-1"
                >
                  {loadingId === tmpl.id ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-bg-secondary border-t-accent-light"></div>
                  ) : loadingId === 'done' ? (
                    <>
                      <CheckCircle2 size={18} /> Loaded!
                    </>
                  ) : (
                    <>
                      <Play size={18} fill="currentColor" /> Load
                    </>
                  )}
                </button>
                
                <div className="flex gap-1">
                  <div className="flex flex-col mx-1">
                    <button 
                      onClick={() => handleMoveTemplate(idx, 'up')}
                      disabled={idx === 0}
                      className="text-text-tertiary hover:text-text-primary disabled:opacity-30 disabled:hover:text-text-tertiary"
                    >
                      <ChevronUp size={20} />
                    </button>
                    <button 
                      onClick={() => handleMoveTemplate(idx, 'down')}
                      disabled={idx === templates.length - 1}
                      className="text-text-tertiary hover:text-text-primary disabled:opacity-30 disabled:hover:text-text-tertiary"
                    >
                      <ChevronDown size={20} />
                    </button>
                  </div>
                  <button
                    onClick={() => setEditingTemplate(tmpl)}
                    className="rounded-xl bg-bg-tertiary p-3 text-text-secondary hover:text-text-primary active:bg-border-color active:scale-90 transition-all"
                    aria-label="Edit"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(tmpl.id)}
                    className="rounded-xl bg-danger/10 p-3 text-danger hover:bg-danger/20 active:bg-danger active:text-white active:scale-90 transition-all"
                    aria-label="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </StaggeredList>
      )}
    </div>
  );
}
