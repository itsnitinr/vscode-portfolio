import { useSyncExternalStore } from 'react';

// The "Tour the portfolio" walkthrough on the Welcome page. Steps tick off
// as the visitor does them anywhere in the workbench, like VS Code's
// Getting Started walkthroughs.

export type WalkthroughStep = 'about' | 'projects' | 'palette' | 'theme' | 'terminal' | 'search';

export const WALKTHROUGH_STEPS: {
  id: WalkthroughStep;
  title: string;
  description: string;
}[] = [
  { id: 'about', title: 'Read about me', description: 'Open about.html to see my background and experience.' },
  { id: 'projects', title: 'Browse my projects', description: 'Open projects.js for the things I have built.' },
  { id: 'palette', title: 'Open the Command Palette', description: 'Press Ctrl+Shift+P to find any command.' },
  { id: 'theme', title: 'Pick a color theme', description: 'Press K then T, or use Settings, to try another theme.' },
  { id: 'search', title: 'Search the portfolio', description: 'Press Ctrl+Shift+F and look for a skill.' },
  { id: 'terminal', title: 'Run a terminal command', description: 'Press Ctrl+` and try "neofetch".' },
];

const STORAGE_KEY = 'walkthrough';

let completed: WalkthroughStep[] | null = null;
const listeners = new Set<() => void>();
const EMPTY: WalkthroughStep[] = [];

const load = (): WalkthroughStep[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    const ids = WALKTHROUGH_STEPS.map(step => step.id) as string[];
    return Array.isArray(saved) ? saved.filter(id => ids.includes(id)) : [];
  } catch {
    return [];
  }
};

const getSnapshot = () => (completed ??= load());

const save = (steps: WalkthroughStep[]) => {
  completed = steps;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(steps));
  } catch {}
  listeners.forEach(listener => listener());
};

export const completeStep = (step: WalkthroughStep) => {
  if (typeof window === 'undefined') return;
  const current = getSnapshot();
  if (!current.includes(step)) save([...current, step]);
};

export const resetWalkthrough = () => save([]);

export const useWalkthrough = () =>
  useSyncExternalStore(
    listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot,
    () => EMPTY
  );
