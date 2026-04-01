'use client';

import { useState, useRef, useEffect } from 'react';
import { Movement } from '../types';

interface Props {
  movements: Movement[];
  onLogSet: (movementName: string, reps: number, weight: number) => void;
  lastLogged?: { movementName: string; reps: number; weight: number };
}

export default function WorkoutForm({ movements, onLogSet, lastLogged }: Props) {
  const [movementName, setMovementName] = useState('');
  const [reps, setReps] = useState<string>('');
  const [weight, setWeight] = useState<string>('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus effect to reset selections easily
  useEffect(() => {
    if (lastLogged && movementName === '') {
      setMovementName(lastLogged.movementName);
      setReps(lastLogged.reps.toString());
      setWeight(lastLogged.weight.toString());
    }
  }, [lastLogged, movementName]);

  const filteredMovements = movementName
    ? movements
        .filter(m => m.name.toLowerCase().includes(movementName.toLowerCase()))
        .slice(0, 8)
    : [];

  const handleLogSet = () => {
    if (!movementName || !reps || !weight) return;
    onLogSet(movementName, parseInt(reps), parseFloat(weight));
    // Refocus for next set, keep weight and reps
    inputRef.current?.focus();
  };

  const repeatLastSet = () => {
    if (lastLogged) {
      onLogSet(lastLogged.movementName, lastLogged.reps, lastLogged.weight);
    }
  };

  return (
    <div className="card-depth rounded-[24px] bg-bg-secondary p-4 mb-6 relative">
      <div className="flex flex-col gap-3">
        {/* Movement Input */}
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Movement name"
            value={movementName}
            onChange={(e) => {
              setMovementName(e.target.value);
              setShowAutocomplete(true);
            }}
            onFocus={() => setShowAutocomplete(true)}
            onBlur={() => setTimeout(() => setShowAutocomplete(false), 200)}
            className="w-full rounded-xl bg-bg-tertiary px-4 py-3.5 text-lg font-medium text-text-primary outline-none focus:ring-2 focus:ring-accent"
          />
          {showAutocomplete && filteredMovements.length > 0 && (
            <div className="absolute z-10 mt-2 w-full rounded-xl bg-bg-secondary card-depth max-h-48 overflow-y-auto border border-border-color">
              {filteredMovements.map(m => (
                <div
                  key={m.id}
                  onClick={() => {
                    setMovementName(m.name);
                    setShowAutocomplete(false);
                    // maybe find if there is a default rep/weight for this movement from history...
                  }}
                  className="px-4 py-3 active:bg-accent-light active:text-accent font-medium text-text-secondary cursor-pointer border-b border-border-color last:border-0"
                >
                  {m.name}
                  <span className="text-xs text-text-tertiary ml-2 uppercase font-bold tracking-widest">{m.category}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reps & Weight row */}
        <div className="flex gap-3">
          <input
            type="number"
            placeholder="Reps"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            className="w-1/2 rounded-xl bg-bg-tertiary px-4 py-3.5 text-lg font-bold text-center text-text-primary outline-none focus:ring-2 focus:ring-accent"
          />
          <input
            type="number"
            placeholder="Weight"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-1/2 rounded-xl bg-bg-tertiary px-4 py-3.5 text-lg font-bold text-center text-text-primary outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        {/* Action Buttons */}
        <button
          onClick={handleLogSet}
          disabled={!movementName || !reps || !weight}
          className="w-full rounded-xl bg-accent px-4 py-4 font-bold text-lg text-text-on-accent shadow-btn active:scale-95 disabled:opacity-50 transition-all uppercase tracking-wide ease-spring"
        >
          Log Set
        </button>

        {lastLogged && (
          <button
            onClick={repeatLastSet}
            className="w-full rounded-xl bg-accent-light px-4 py-3 font-medium text-sm text-accent active:bg-bg-tertiary active:scale-95 transition-all outline-none"
          >
            Repeat Last: {lastLogged.movementName} ({lastLogged.reps} × {lastLogged.weight})
          </button>
        )}
      </div>
    </div>
  );
}
