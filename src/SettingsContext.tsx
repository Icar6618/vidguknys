import React, { createContext, useContext, useState } from 'react';

export interface AppSettings {
  showThemeOnHome: boolean;
  sendOnEnter: boolean;
  chatOpenVibrate: boolean;
  chatOpenSound: boolean;
  notifyOnlyBackground: boolean;
  newMsgVibrate: boolean;
  newMsgSound: boolean;
  quickChatAlerts: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  showThemeOnHome: true,
  sendOnEnter: true,
  chatOpenVibrate: false,
  chatOpenSound: false,
  notifyOnlyBackground: false,
  newMsgVibrate: true,
  newMsgSound: false,
  quickChatAlerts: true,
};

const STORAGE_KEY = 'vidguknys_settings';

function loadSettings(): AppSettings {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
  }
  return DEFAULT_SETTINGS;
}

interface SettingsContextValue {
  settings: AppSettings;
  toggleSetting: (key: keyof AppSettings) => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  toggleSetting: () => {},
});

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);

  const toggleSetting = (key: keyof AppSettings) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  return (
    <SettingsContext.Provider value={{ settings, toggleSetting }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
