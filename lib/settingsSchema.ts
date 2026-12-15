import { DEFAULT_THEME, THEME_IDS } from '@/lib/themes';

// Setting types, defaults and validation. Kept free of React so the server
// layout's boot script can share them.

export type ReduceMotion = 'auto' | 'on' | 'off';
export type CursorStyle = 'block' | 'line' | 'underline';

export interface Settings {
  'workbench.colorTheme': string;
  'workbench.reduceMotion': ReduceMotion;
  'workbench.statusBar.visible': boolean;
  'editor.fontSize': number;
  'editor.minimap.enabled': boolean;
  'editor.smoothScrolling': boolean;
  'breadcrumbs.enabled': boolean;
  'terminal.integrated.cursorStyle': CursorStyle;
}

export type SettingKey = keyof Settings;

export const DEFAULT_SETTINGS: Settings = {
  'workbench.colorTheme': DEFAULT_THEME,
  'workbench.reduceMotion': 'auto',
  'workbench.statusBar.visible': true,
  'editor.fontSize': 14,
  'editor.minimap.enabled': true,
  'editor.smoothScrolling': true,
  'breadcrumbs.enabled': true,
  'terminal.integrated.cursorStyle': 'block',
};

export const FONT_SIZE_RANGE = { min: 10, max: 22 } as const;

export const SETTINGS_STORAGE_KEY = 'settings';
// Panel sizes, written by the workbench layout
export const LAYOUT_STORAGE_KEY = 'layout';
// The theme used to be stored on its own under this key
export const LEGACY_THEME_KEY = 'theme';

export const isValid = <K extends SettingKey>(key: K, value: unknown): value is Settings[K] => {
  switch (key) {
    case 'workbench.colorTheme':
      return typeof value === 'string' && THEME_IDS.includes(value);
    case 'workbench.reduceMotion':
      return value === 'auto' || value === 'on' || value === 'off';
    case 'terminal.integrated.cursorStyle':
      return value === 'block' || value === 'line' || value === 'underline';
    case 'editor.fontSize':
      return (
        typeof value === 'number' &&
        value >= FONT_SIZE_RANGE.min &&
        value <= FONT_SIZE_RANGE.max
      );
    default:
      return typeof value === 'boolean';
  }
};

// Keeps known keys with valid values and falls back to defaults for the rest
export const parseSettings = (raw: unknown): Settings => {
  const settings = { ...DEFAULT_SETTINGS };
  if (typeof raw !== 'object' || raw === null) return settings;

  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingKey[]) {
    const value = (raw as Record<string, unknown>)[key];
    if (isValid(key, value)) {
      (settings as Record<SettingKey, unknown>)[key] = value;
    }
  }
  return settings;
};

