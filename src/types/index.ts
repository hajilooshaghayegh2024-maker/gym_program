// ── Movement ────────────────────────────────────────────────
export type MovementCategory =
  | 'Legs'
  | 'Back'
  | 'Chest'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Cardio'
  | 'Other';

export interface Movement {
  id: string;
  name: string;
  category: MovementCategory;
  isCustom: boolean;
}

// ── Workout ─────────────────────────────────────────────────
export interface WorkoutEntry {
  id: string;
  movementName: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
  notes: string;
  createdAt: number;
}

export interface Workout {
  id: string;
  date: string; // YYYY-MM-DD
  entries: WorkoutEntry[];
  createdAt: number;
  completed: boolean;
}

// ── Template ────────────────────────────────────────────────
export interface TemplateEntry {
  movementName: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
}

export interface Template {
  id: string;
  name: string;
  entries: TemplateEntry[];
  createdAt: number;
  order: number;
}

// ── Settings ────────────────────────────────────────────────
export interface UserSettings {
  unit: 'kg' | 'lbs';
  theme: 'system' | 'light' | 'dark';
}

// ── Grouped entries (for display) ───────────────────────────
export interface GroupedEntries {
  movementName: string;
  entries: WorkoutEntry[];
}
