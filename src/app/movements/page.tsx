'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Movement, MovementCategory } from '../../types';
import { getMovements, deleteMovement, addMovement, updateMovement } from '../../lib/firestore';
import StaggeredList from '../../components/StaggeredList';
import { SkeletonList } from '../../components/Skeleton';
import { Plus, Trash2, Pencil, Check, X } from 'lucide-react';

const CATEGORIES: MovementCategory[] = ['Legs', 'Back', 'Chest', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other'];

export default function MovementsPage() {
  const { user } = useAuth();
  const [movements, setMovements] = useState<Movement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<MovementCategory | 'All'>('All');
  const [search, setSearch] = useState('');

  // Add movement form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<MovementCategory>('Other');

  // Edit movement state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<MovementCategory>('Other');

  useEffect(() => {
    if (!user) return;
    getMovements(user.uid).then(data => {
      setMovements(data.sort((a,b) => a.name.localeCompare(b.name)));
      setLoading(false);
    });
  }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newName.trim()) return;
    
    const mov: Omit<Movement, 'id'> = {
      name: newName.trim(),
      category: newCategory,
      isCustom: true
    };
    
    const tempId = `temp-${Date.now()}`;
    const newDocs = [{ ...mov, id: tempId }, ...movements].sort((a,b) => a.name.localeCompare(b.name));
    setMovements(newDocs);
    setNewName('');

    const id = await addMovement(user.uid, mov);
    setMovements(prev => prev.map(m => m.id === tempId ? { ...m, id } : m));
  };

  const handleEditSave = async (id: string) => {
    if (!user || !editName.trim()) return;
    
    setMovements(prev => prev.map(m => m.id === id ? { ...m, name: editName.trim(), category: editCategory } : m));
    setEditingId(null);
    
    // In a real app we would want a firestore helper function `updateMovement` 
    // Here we assume it exists and updates the document using setDoc or updateDoc.
    await updateMovement(user.uid, id, { name: editName.trim(), category: editCategory });
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    setMovements(prev => prev.filter(m => m.id !== id));
    await deleteMovement(user.uid, id);
  };

  const filtered = movements.filter(m => {
    const matchCat = filter === 'All' || m.category === filter;
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="flex flex-col gap-6 py-4">
      <h1 className="text-3xl font-bold tracking-tight">Movements</h1>

      {/* Add new movement */}
      <form onSubmit={handleAdd} className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color p-4">
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            placeholder="New movement..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            className="flex-1 rounded-xl bg-bg-tertiary px-4 py-3 text-base outline-none focus:ring-2 focus:ring-accent"
          />
          <select
            value={newCategory}
            onChange={e => setNewCategory(e.target.value as MovementCategory)}
            className="rounded-xl bg-bg-tertiary px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent appearance-none min-w-[100px]"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button
          type="submit"
          disabled={!newName.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3.5 font-bold text-text-on-accent shadow-btn active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wide"
        >
          <Plus size={18} /> Add Movement
        </button>
      </form>

      {/* Filters */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 pt-1 no-scrollbar">
        <button
          onClick={() => setFilter('All')}
          className={`flex-shrink-0 rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wider transition-all
            ${filter === 'All' ? 'bg-text-primary text-bg-primary shadow-sm' : 'bg-bg-tertiary text-text-secondary hover:text-text-primary'}`}
        >
          All
        </button>
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`flex-shrink-0 rounded-full px-5 py-2 text-sm font-bold uppercase tracking-wider transition-all
              ${filter === c ? 'bg-text-primary text-bg-primary shadow-sm' : 'bg-bg-tertiary text-text-secondary hover:text-text-primary'}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="relative mb-2">
        <input
          type="search"
          placeholder="Search movements..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full rounded-2xl bg-bg-secondary px-5 py-4 text-base outline-none border border-border-color focus:border-accent shadow-sm"
        />
      </div>

      {loading ? (
        <SkeletonList count={5} />
      ) : (
        <StaggeredList>
          {filtered.map(m => (
            <div key={m.id} className="flex items-center justify-between rounded-2xl bg-bg-secondary card-depth p-4 border border-border-color group">
              {editingId === m.id ? (
                <div className="flex-1 flex gap-2 items-center w-full">
                  <div className="flex flex-col gap-2 flex-1">
                    <input 
                      type="text" 
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="w-full rounded-xl bg-bg-tertiary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
                    />
                    <select
                      value={editCategory}
                      onChange={e => setEditCategory(e.target.value as MovementCategory)}
                      className="w-full rounded-xl bg-bg-tertiary px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent appearance-none"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => handleEditSave(m.id)} className="p-2 rounded-xl bg-success/10 text-success hover:bg-success/20 transition-all">
                      <Check size={18} />
                    </button>
                    <button onClick={() => setEditingId(null)} className="p-2 rounded-xl bg-bg-tertiary text-text-secondary hover:bg-border-color transition-all">
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <h3 className="text-lg font-bold text-text-primary">{m.name}</h3>
                    <span className="text-xs font-bold uppercase tracking-widest text-text-tertiary">{m.category}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => {
                        setEditingId(m.id);
                        setEditName(m.name);
                        setEditCategory(m.category);
                      }}
                      className="rounded-full bg-accent-light/50 p-2 text-accent transition-all hover:bg-accent-light active:scale-90"
                      aria-label="Edit"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="rounded-full bg-danger/10 p-2 text-danger transition-all hover:bg-danger/20 active:scale-90"
                      aria-label="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-text-tertiary">No movements found.</div>
          )}
        </StaggeredList>
      )}
    </div>
  );
}
