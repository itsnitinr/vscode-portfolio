export interface ThemeInfo {
  id: string;
  name: string;
  publisher: string;
  type: 'dark' | 'light';
}

// Color values for each theme live in styles/themes.css, keyed by id
export const THEMES: ThemeInfo[] = [
  { id: 'github-dark', name: 'GitHub Dark', publisher: 'GitHub', type: 'dark' },
  { id: 'dark-modern', name: 'Dark Modern', publisher: 'Microsoft', type: 'dark' },
  { id: 'one-dark-pro', name: 'One Dark Pro', publisher: 'binaryify', type: 'dark' },
  { id: 'dracula', name: 'Dracula', publisher: 'Dracula Theme', type: 'dark' },
  { id: 'monokai', name: 'Monokai', publisher: 'Microsoft', type: 'dark' },
  { id: 'catppuccin-mocha', name: 'Catppuccin Mocha', publisher: 'Catppuccin', type: 'dark' },
  { id: 'ayu-dark', name: 'Ayu Dark', publisher: 'teabyii', type: 'dark' },
  { id: 'ayu-mirage', name: 'Ayu Mirage', publisher: 'teabyii', type: 'dark' },
  { id: 'nord', name: 'Nord', publisher: 'arcticicestudio', type: 'dark' },
  { id: 'night-owl', name: 'Night Owl', publisher: 'sarah.drasner', type: 'dark' },
  { id: 'github-light', name: 'GitHub Light', publisher: 'GitHub', type: 'light' },
  { id: 'light-modern', name: 'Light Modern', publisher: 'Microsoft', type: 'light' },
];

export const DEFAULT_THEME = THEMES[0].id;

export const THEME_IDS = THEMES.map(theme => theme.id);

export const getTheme = (id: string) => THEMES.find(theme => theme.id === id);
