import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '../config/api';
import { Platform } from 'react-native';

export type AppLanguage = 'en' | 'hi' | 'hg';
export type FontScaleMode = 'small' | 'normal' | 'large';

const STORAGE_LANG_KEY = '@ems_app_language';
const STORAGE_SCALE_KEY = '@ems_font_scale';

const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    home: 'Home',
    attendance: 'Attendance',
    tasks: 'Tasks',
    profile: 'Profile',
    settings: 'Settings',
    language: 'App Language',
    fontSize: 'Font Size',
    accessibility: 'Language & Accessibility',
    biometricLock: 'Biometric / App Lock',
    notifications: 'Push Notifications',
    changePassword: 'Change Password',
    logout: 'Logout',
    saved: 'Preferences saved',
  },
  hi: {
    home: 'होम',
    attendance: 'उपस्थिति',
    tasks: 'कार्य',
    profile: 'प्रोफ़ाइल',
    settings: 'सेटिंग्स',
    language: 'ऐप भाषा',
    fontSize: 'फ़ॉन्ट आकार',
    accessibility: 'भाषा और एक्सेसिबिलिटी',
    biometricLock: 'बायोमेट्रिक / ऐप लॉक',
    notifications: 'पुश नोटिफिकेशन',
    changePassword: 'पासवर्ड बदलें',
    logout: 'लॉगआउट',
    saved: 'सेटिंग्स सेव हो गईं',
  },
  hg: {
    home: 'Home',
    attendance: 'Attendance',
    tasks: 'Tasks',
    profile: 'Profile',
    settings: 'Settings',
    language: 'App Language',
    fontSize: 'Font Size',
    accessibility: 'Language & Accessibility',
    biometricLock: 'Biometric / App Lock',
    notifications: 'Push Notifications',
    changePassword: 'Password Change',
    logout: 'Logout',
    saved: 'Preferences save ho gayi',
  },
};

interface LanguageContextValue {
  language: AppLanguage;
  fontScale: FontScaleMode;
  scaleFactor: number;
  setLanguage: (lang: AppLanguage) => void;
  setFontScale: (scale: FontScaleMode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  fontScale: 'normal',
  scaleFactor: 1,
  setLanguage: () => {},
  setFontScale: () => {},
  t: (k) => k,
});

function readStored(key: string): string | null {
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // ignore
  }
  return null;
}

function writeStored(key: string, val: string) {
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(key, val);
    }
  } catch {
    // ignore
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<AppLanguage>('en');
  const [fontScale, setScaleState] = useState<FontScaleMode>('normal');

  useEffect(() => {
    const savedLang = readStored(STORAGE_LANG_KEY) as AppLanguage | null;
    if (savedLang && ['en', 'hi', 'hg'].includes(savedLang)) {
      setLangState(savedLang);
    }
    const savedScale = readStored(STORAGE_SCALE_KEY) as FontScaleMode | null;
    if (savedScale && ['small', 'normal', 'large'].includes(savedScale)) {
      setScaleState(savedScale);
    }
    apiClient
      .get('/account/settings')
      .then((res) => {
        const s = res.data?.settings || res.data?.data || res.data || {};
        if (s.fontScale && ['small', 'normal', 'large'].includes(s.fontScale)) {
          setScaleState(s.fontScale);
        }
      })
      .catch(() => {});
  }, []);

  const setLanguage = (lang: AppLanguage) => {
    setLangState(lang);
    writeStored(STORAGE_LANG_KEY, lang);
  };

  const setFontScale = (scale: FontScaleMode) => {
    setScaleState(scale);
    writeStored(STORAGE_SCALE_KEY, scale);
    apiClient.put('/account/settings', { fontScale: scale }).catch(() => {});
  };

  const scaleFactor = fontScale === 'small' ? 0.9 : fontScale === 'large' ? 1.15 : 1;

  const t = (key: string) => TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;

  return (
    <LanguageContext.Provider value={{ language, fontScale, scaleFactor, setLanguage, setFontScale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
