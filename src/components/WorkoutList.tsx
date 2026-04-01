'use client';

import { useState } from 'react';
import { WorkoutEntry } from '../types';
import { Copy, Trash2 } from 'lucide-react';

interface Props {
  entries: WorkoutEntry[];
  onDeleteEntry: (id: string) => void;
  onDeleteMovement: (movementName: string) => void;
  onDuplicateEntry: (entry: WorkoutEntry) => void;
  onEditEntry: (id: string, updates: Partial<WorkoutEntry>) => void;
}

export default function WorkoutList({
  entries,
  onDeleteEntry,
  onDeleteMovement,
  onDuplicateEntry,
  onEditEntry,
}: Props) {
  const [editingParams, setEditingParams] = useState<{ id: string; field: 'reps' | 'weight'; value: string } | null>(null);

  // Group entries by movement name
  const groupedRows: { [key: string]: WorkoutEntry[] } = {};
  entries.forEach((entry) => {
    if (!groupedRows[entry.movementName]) {
      groupedRows[entry.movementName] = [];
    }
    groupedRows[entry.movementName].push(entry);
  });

  const handleSaveEdit = () => {
    if (!editingParams) return;
    const { id, field, value } = editingParams;
    const numValue = field === 'reps' ? parseInt(value) || 0 : parseFloat(value) || 0;
    onEditEntry(id, { [field]: numValue });
    setEditingParams(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setEditingParams(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {Object.entries(groupedRows).map(([movementName, sets]) => (
        <div key={movementName} className="card-depth overflow-hidden rounded-[24px] bg-bg-secondary border border-border-color animate-fade-in group/card">
          {/* Header */}
          <div className="flex items-center justify-between bg-bg-tertiary px-5 py-3 border-b border-border-color">
            <h2 className="text-lg font-bold text-text-primary">{movementName}</h2>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-text-tertiary">{sets.length} {sets.length === 1 ? 'SET' : 'SETS'}</span>
              <button
                onClick={() => onDeleteMovement(movementName)}
                className="text-text-tertiary hover:text-danger active:text-danger-active active:scale-90 transition-all"
                aria-label="Delete movement"
              >
                <Trash2 size={16} strokeWidth={2.5} />
              </button>
            </div>
          </div>
          
          {/* Sets List */}
          <div className="px-5 py-2">
            {sets.map((set, index) => (
              <div key={set.id} className="group flex items-center justify-between py-2.5 border-b border-border-color last:border-0 hover:bg-bg-tertiary/10">
                <div className="w-8 text-sm font-bold text-text-tertiary">{index + 1}</div>
                
                {/* Editable Values */}
                <div className="flex-1 flex items-center">
                  {editingParams?.id === set.id && editingParams?.field === 'weight' ? (
                    <input
                      type="number"
                      autoFocus
                      value={editingParams.value}
                      onChange={(e) => setEditingParams({ ...editingParams, value: e.target.value })}
                      onBlur={handleSaveEdit}
                      onKeyDown={handleKeyDown}
                      className="w-16 rounded bg-bg-primary px-1 text-lg font-bold text-center text-text-primary outline-none focus:ring-2 focus:ring-accent ml-1"
                    />
                  ) : (
                    <span 
                      className="text-lg font-bold mx-1 cursor-text hover:text-accent transition-colors"
                      onClick={() => setEditingParams({ id: set.id, field: 'weight', value: set.weight.toString() })}
                    >
                      {set.weight}
                    </span> 
                  )}
                  <span className="text-sm font-medium text-text-secondary">{set.unit}</span>
                  
                  <span className="mx-2 text-text-tertiary">×</span>
                  
                  {editingParams?.id === set.id && editingParams?.field === 'reps' ? (
                    <input
                      type="number"
                      autoFocus
                      value={editingParams.value}
                      onChange={(e) => setEditingParams({ ...editingParams, value: e.target.value })}
                      onBlur={handleSaveEdit}
                      onKeyDown={handleKeyDown}
                      className="w-16 rounded bg-bg-primary px-1 text-lg font-bold text-center text-text-primary outline-none focus:ring-2 focus:ring-accent mx-1"
                    />
                  ) : (
                    <span 
                      className="text-lg font-bold mx-1 cursor-text hover:text-accent transition-colors"
                      onClick={() => setEditingParams({ id: set.id, field: 'reps', value: set.reps.toString() })}
                    >
                      {set.reps}
                    </span>
                  )}
                  <span className="text-sm font-medium text-text-secondary">reps</span>
                </div>
                
                <div className="flex items-center gap-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onDuplicateEntry(set)}
                    className="p-1 text-text-tertiary hover:text-accent active:scale-90 transition-transform"
                    aria-label="Duplicate set"
                  >
                    <Copy size={16} strokeWidth={2.5} />
                  </button>
                  <button
                    onClick={() => onDeleteEntry(set.id)}
                    className="p-1 text-text-tertiary hover:text-danger active:scale-90 transition-transform"
                    aria-label="Delete set"
                  >
                    <Trash2 size={16} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
