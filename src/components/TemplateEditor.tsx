import { useState, useRef, useEffect } from 'react';
import { Movement, TemplateEntry } from '../types';
import { Copy, Trash2, ChevronUp, ChevronDown } from 'lucide-react';

interface Props {
  initialName?: string;
  initialEntries?: TemplateEntry[];
  movements: Movement[];
  onSave: (name: string, entries: TemplateEntry[]) => Promise<void>;
  onCancel: () => void;
}

export default function TemplateEditor({
  initialName = '',
  initialEntries = [],
  movements,
  onSave,
  onCancel,
}: Props) {
  const [name, setName] = useState(initialName);
  const [entries, setEntries] = useState<TemplateEntry[]>(initialEntries);
  
  // Autocomplete state
  const [search, setSearch] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  
  // Undo state
  const [deletedEntry, setDeletedEntry] = useState<{ entry: TemplateEntry; index: number } | null>(null);
  const [showUndoToast, setShowUndoToast] = useState(false);
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const filteredMovements = search
    ? movements
        .filter(m => m.name.toLowerCase().includes(search.toLowerCase()))
        .slice(0, 8)
    : [];

  const handleAddMovement = (movement: Movement) => {
    setEntries(prev => [
      ...prev,
      { movementName: movement.name, reps: 10, weight: 0, unit: 'kg' } // Default values
    ]);
    setSearch('');
    setShowAutocomplete(false);
  };

  const handleUpdateEntry = (index: number, updates: Partial<TemplateEntry>) => {
    setEntries(prev => prev.map((e, i) => i === index ? { ...e, ...updates } : e));
  };

  const handleDeleteEntry = (index: number) => {
    const entryToDelete = entries[index];
    setDeletedEntry({ entry: entryToDelete, index });
    setEntries(prev => prev.filter((_, i) => i !== index));
    
    setShowUndoToast(true);
    if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
    undoTimeoutRef.current = setTimeout(() => {
      setShowUndoToast(false);
      setDeletedEntry(null);
    }, 5000);
  };

  const handleUndoDelete = () => {
    if (!deletedEntry) return;
    setEntries(prev => {
      const newEntries = [...prev];
      newEntries.splice(deletedEntry.index, 0, deletedEntry.entry);
      return newEntries;
    });
    setShowUndoToast(false);
    setDeletedEntry(null);
    if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
  };

  const handleDuplicateEntry = (index: number) => {
    const entryToDuplicate = entries[index];
    setEntries(prev => {
      const newEntries = [...prev];
      newEntries.splice(index + 1, 0, { ...entryToDuplicate });
      return newEntries;
    });
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setEntries(prev => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === entries.length - 1) return;
    setEntries(prev => {
      const next = [...prev];
      [next[index + 1], next[index]] = [next[index], next[index + 1]];
      return next;
    });
  };

  const handleSave = async () => {
    if (!name.trim() || entries.length === 0) return;
    await onSave(name, entries);
  };

  return (
    <div className="flex flex-col gap-6 py-4 fixed inset-0 z-50 bg-bg-primary overflow-y-auto px-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-bg-primary/95 backdrop-blur-md pt-4 pb-4 z-10 border-b border-border-color">
        <button
          onClick={onCancel}
          className="text-text-secondary font-bold hover:text-text-primary active:scale-95 transition-all"
        >
          Cancel
        </button>
        <h2 className="text-xl font-bold tracking-tight text-text-primary">
          {initialName ? 'Edit Template' : 'New Template'}
        </h2>
        <button
          onClick={handleSave}
          disabled={!name.trim() || entries.length === 0}
          className="text-accent font-bold uppercase tracking-wider disabled:opacity-50 active:scale-95 transition-all"
        >
          Save
        </button>
      </div>

      {showUndoToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-4 rounded-full bg-bg-secondary px-6 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.15)] border border-border-color animate-fade-in text-sm font-medium">
          <span>Deleted {deletedEntry?.entry.movementName}</span>
          <button onClick={handleUndoDelete} className="text-accent font-bold uppercase tracking-wider text-xs">Undo</button>
        </div>
      )}

      {/* Name Input */}
      <div>
        <label className="block text-sm font-bold text-text-secondary uppercase tracking-wider mb-2">Template Name</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Pull Day"
          className="w-full rounded-xl bg-bg-secondary px-4 py-4 text-lg font-bold text-text-primary border border-border-color outline-none focus:ring-2 focus:ring-accent transition-all"
        />
      </div>

      {/* Search Input */}
      <div className="relative">
        <label className="block text-sm font-bold text-text-secondary uppercase tracking-wider mb-2">Add Movement</label>
        <input
          type="text"
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            setShowAutocomplete(true);
          }}
          onFocus={() => setShowAutocomplete(true)}
          placeholder="Search movements..."
          className="w-full rounded-xl bg-bg-secondary px-4 py-3.5 text-lg font-medium text-text-primary border border-border-color outline-none focus:ring-2 focus:ring-accent"
        />
        {showAutocomplete && search && (
          <div className="absolute z-20 mt-2 w-full rounded-xl bg-bg-secondary card-depth max-h-48 overflow-y-auto border border-border-color shadow-lg">
            {filteredMovements.length > 0 ? filteredMovements.map(m => (
              <div
                key={m.id}
                onMouseDown={(e) => {
                  e.preventDefault(); // Prevent blur
                  handleAddMovement(m);
                }}
                className="px-4 py-3 active:bg-accent-light active:text-accent font-medium text-text-secondary cursor-pointer border-b border-border-color last:border-0 hover:bg-bg-tertiary"
              >
                {m.name}
                <span className="text-xs text-text-tertiary ml-2 uppercase font-bold tracking-widest">{m.category}</span>
              </div>
            )) : (
              <div className="px-4 py-3 text-text-tertiary">No movements found</div>
            )}
          </div>
        )}
      </div>

      {/* Entries List */}
      <div className="flex flex-col gap-4 mt-2">
        {entries.map((entry, index) => (
          <div key={index} className="card-depth rounded-[24px] bg-bg-secondary border border-border-color p-4 animate-fade-in group">
            <div className="flex items-center gap-3">
              {/* Reorder controls */}
              <div className="flex flex-col gap-1 items-center justify-center">
                <button 
                  onClick={() => handleMoveUp(index)} 
                  disabled={index === 0}
                  className="p-1 text-text-tertiary hover:text-text-primary disabled:opacity-20 active:scale-95"
                >
                  <ChevronUp size={20} />
                </button>
                <button 
                  onClick={() => handleMoveDown(index)}
                  disabled={index === entries.length - 1}
                  className="p-1 text-text-tertiary hover:text-text-primary disabled:opacity-20 active:scale-95"
                >
                  <ChevronDown size={20} />
                </button>
              </div>

              {/* Entry Details */}
              <div className="flex-1">
                <h3 className="text-lg font-bold text-text-primary mb-2 line-clamp-1 break-all pr-2">{entry.movementName}</h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={entry.reps || ''}
                    onChange={e => handleUpdateEntry(index, { reps: parseInt(e.target.value) || 0 })}
                    placeholder="Reps"
                    className="w-16 rounded-xl bg-bg-tertiary px-2 py-2 text-center text-lg font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent"
                  />
                  <div className="flex items-center text-text-tertiary font-bold">×</div>
                  <input
                    type="number"
                    value={entry.weight || ''}
                    onChange={e => handleUpdateEntry(index, { weight: parseInt(e.target.value) || 0 })}
                    placeholder="Weight"
                    className="w-16 rounded-xl bg-bg-tertiary px-2 py-2 text-center text-lg font-bold text-text-primary outline-none focus:ring-2 focus:ring-accent"
                  />
                  <div className="flex items-center text-text-secondary font-medium pl-1">{entry.unit}</div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-2 pr-1 items-center justify-center">
                <button
                  onClick={() => handleDuplicateEntry(index)}
                  className="p-2 w-10 h-10 rounded-xl bg-bg-tertiary text-text-secondary hover:text-accent active:scale-90 transition-all flex items-center justify-center"
                >
                  <Copy size={18} strokeWidth={2.5} />
                </button>
                <button
                  onClick={() => handleDeleteEntry(index)}
                  className="p-2 w-10 h-10 rounded-xl bg-danger/10 text-danger hover:bg-danger/20 active:bg-danger active:text-white active:scale-90 transition-all flex items-center justify-center"
                >
                  <Trash2 size={18} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {entries.length === 0 && (
          <div className="py-12 text-center text-text-tertiary text-lg font-medium border-2 border-dashed border-border-color rounded-[24px]">
            No movements added yet.
          </div>
        )}
      </div>
    </div>
  );
}
