import { db } from './firebase';
import { collection, doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, writeBatch, query, where, orderBy } from 'firebase/firestore';
import { Workout, WorkoutEntry, Template, TemplateEntry, Movement, UserSettings } from '../types';

export const getUserDocRef = (userId: string, path: string) => doc(db, 'users', userId, path);
export const getUserCollectionRef = (userId: string, path: string) => collection(db, 'users', userId, path);

export const getMovements = async (userId: string): Promise<Movement[]> => {
  const snap = await getDocs(getUserCollectionRef(userId, 'movements'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Movement));
};

export const addMovement = async (userId: string, movement: Omit<Movement, 'id'>) => {
  const ref = doc(getUserCollectionRef(userId, 'movements'));
  await setDoc(ref, movement);
  return ref.id;
};

export const deleteMovement = async (userId: string, id: string) => {
  await deleteDoc(getUserDocRef(userId, `movements/${id}`));
};

export const updateMovement = async (userId: string, id: string, data: Partial<Movement>) => {
  await updateDoc(getUserDocRef(userId, `movements/${id}`), data);
};

export const getWorkouts = async (userId: string): Promise<Workout[]> => {
  const q = query(getUserCollectionRef(userId, 'workouts'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  const workouts = snap.docs.map(d => ({ id: d.id, ...d.data() } as Workout));
  return workouts.filter(w => w.entries && w.entries.length > 0);
};

export const addEntriesToWorkout = async (userId: string, workoutId: string, entries: WorkoutEntry[], date: string) => {
  const ref = getUserDocRef(userId, `workouts/${workoutId}`);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      date,
      entries,
      createdAt: Date.now(),
      completed: false
    });
  } else {
    const data = snap.data() as Workout;
    await updateDoc(ref, {
      entries: [...data.entries, ...entries]
    });
  }
};

export const updateWorkoutEntries = async (userId: string, workoutId: string, entries: WorkoutEntry[]) => {
  const ref = getUserDocRef(userId, `workouts/${workoutId}`);
  if (entries.length === 0) {
    await deleteDoc(ref);
  } else {
    await updateDoc(ref, { entries });
  }
};

export const getTemplates = async (userId: string): Promise<Template[]> => {
  const q = query(getUserCollectionRef(userId, 'templates'), orderBy('order', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Template));
};

export const addTemplate = async (userId: string, template: Omit<Template, 'id'>) => {
  const ref = doc(getUserCollectionRef(userId, 'templates'));
  await setDoc(ref, template);
  return ref.id;
};

export const deleteTemplate = async (userId: string, id: string) => {
  await deleteDoc(getUserDocRef(userId, `templates/${id}`));
};

export const updateTemplate = async (userId: string, id: string, data: Partial<Template>) => {
  await updateDoc(getUserDocRef(userId, `templates/${id}`), data);
};

export const getUserSettings = async (userId: string): Promise<UserSettings | null> => {
  const snap = await getDoc(getUserDocRef(userId, 'settings/current'));
  if (snap.exists()) {
    return snap.data() as UserSettings;
  }
  return null;
};

export const saveUserSettings = async (userId: string, settings: UserSettings) => {
  await setDoc(getUserDocRef(userId, 'settings/current'), settings);
};
