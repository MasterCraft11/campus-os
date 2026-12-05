"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getTranslations, type Locale, type TranslationDictionary } from "@/lib/i18n";

interface AppPreferencesState {
  animationsEnabled: boolean;
  readableMode: boolean;
  soundEnabled: boolean;
  locale: Locale;
  t: TranslationDictionary;
  toggleAnimations: () => void;
  toggleReadableMode: () => void;
  toggleSound: () => void;
  setLocale: (locale: Locale) => void;
}

const AppPreferencesContext = createContext<AppPreferencesState | undefined>(undefined);

export function AppPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [readableMode, setReadableMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setAnimationsEnabled(false);
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setAnimationsEnabled(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("readable-mode", readableMode);
    root.classList.toggle("animations-off", !animationsEnabled);
    root.lang = locale;
  }, [readableMode, animationsEnabled, locale]);

  const value: AppPreferencesState = {
    animationsEnabled,
    readableMode,
    soundEnabled,
    locale,
    t: getTranslations(locale),
    toggleAnimations: () => setAnimationsEnabled((prev) => !prev),
    toggleReadableMode: () => setReadableMode((prev) => !prev),
    toggleSound: () => setSoundEnabled((prev) => !prev),
    setLocale,
  };

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function useAppPreferences(): AppPreferencesState {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return ctx;
}
