'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { UserSettings } from '../types';
import { useAuth } from './AuthContext';
import { getUserSettings, saveUserSettings } from '../lib/firestore';

interface SettingsContextType {
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
  loading: boolean;
}

const defaultSettings: UserSettings = {
  unit: 'kg',
  theme: 'system',
};

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  updateSettings: async () => {},
  loading: true,
});

export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      getUserSettings(user.uid).then(data => {
        if (data) setSettings(data);
        setLoading(false);
      });
    } else {
      setSettings(defaultSettings);
      setLoading(false);
    }
  }, [user]);

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    if (user) {
      await saveUserSettings(user.uid, updated);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};
