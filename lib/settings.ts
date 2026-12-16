import { useSyncExternalStore } from 'react';

import {
  DEFAULT_SETTINGS,
  LEGACY_THEME_KEY,
  SETTINGS_STORAGE_KEY,
  isValid,
  parseSettings,
  type SettingKey,
  type Settings,
} from '@/lib/settingsSchema';

// User settings, modelled on VS Code's settings.json. They're persisted to
// localStorage and applied to <html> as data attributes and CSS variables, so
// styles can react to them without any component re-rendering. The boot
// script in app/layout.tsx applies the saved values before first paint.

import { completeStep } from '@/lib/walkthrough';

export * from '@/lib/settingsSchema';

const load = (): Settings => {
  try {
    const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (saved) return parseSettings(JSON.parse(saved));

    const legacyTheme = localStorage.getItem(LEGACY_THEME_KEY);
    return parseSettings({ 'workbench.colorTheme': legacyTheme });
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

// Only settings that differ from the defaults are saved, like settings.json
const save = (settings: Settings) => {
  const changed = Object.fromEntries(
    Object.entries(settings).filter(
      ([key, value]) => DEFAULT_SETTINGS[key as SettingKey] !== value
    )
  );
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(changed));
    localStorage.removeItem(LEGACY_THEME_KEY);
  } catch {
    // Settings still apply for this visit when storage is unavailable
  }
};

export const applySettings = (settings: Settings) => {
  const root = document.documentElement;
  root.dataset.theme = settings['workbench.colorTheme'];
  root.dataset.reduceMotion = settings['workbench.reduceMotion'];
  root.style.setProperty('--editor-font-size', `${settings['editor.fontSize']}px`);
  root.style.setProperty('--editor-zoom', String(settings['editor.fontSize'] / DEFAULT_SETTINGS['editor.fontSize']));

  // Match the browser chrome (mobile address bar, PWA title bar) to the theme
  const themeColor = getComputedStyle(root).getPropertyValue('--titlebar-bg').trim();
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', themeColor);
};

let state: Settings | null = null;
const listeners = new Set<() => void>();

const getSnapshot = () => (state ??= load());
const getServerSnapshot = () => DEFAULT_SETTINGS;

const emit = () => listeners.forEach(listener => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  // Keep other open tabs of the site in sync
  const onStorage = (e: StorageEvent) => {
    if (e.key !== SETTINGS_STORAGE_KEY) return;
    state = load();
    applySettings(state);
    emit();
  };
  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

export const getSettings = getSnapshot;

export const updateSetting = <K extends SettingKey>(key: K, value: Settings[K]) => {
  if (!isValid(key, value)) return;
  if (key === 'workbench.colorTheme' && value !== getSnapshot()[key]) completeStep('theme');
  state = { ...getSnapshot(), [key]: value };
  save(state);
  applySettings(state);
  emit();
};

export const resetSetting = (key: SettingKey) =>
  updateSetting(key, DEFAULT_SETTINGS[key]);

// Applies a theme without saving it, for previews while picking one
export const previewTheme = (theme: string) => {
  if (!isValid('workbench.colorTheme', theme)) return;
  applySettings({ ...getSnapshot(), 'workbench.colorTheme': theme });
};

export const useSettings = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const useSetting = <K extends SettingKey>(key: K): Settings[K] =>
  useSyncExternalStore(
    subscribe,
    () => getSnapshot()[key],
    () => DEFAULT_SETTINGS[key]
  );
