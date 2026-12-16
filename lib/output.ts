import { useSyncExternalStore } from 'react';

// The "Portfolio" channel of the Output panel: a running log of what happens
// in the workbench, like an extension's output channel in VS Code.

export interface OutputEntry {
  time: Date;
  level: 'info' | 'warning' | 'error';
  message: string;
}

let entries: OutputEntry[] = [];
const listeners = new Set<() => void>();
const EMPTY: OutputEntry[] = [];

export const log = (message: string, level: OutputEntry['level'] = 'info') => {
  entries = [...entries.slice(-199), { time: new Date(), level, message }];
  listeners.forEach(listener => listener());
};

export const clearOutput = () => {
  entries = [];
  listeners.forEach(listener => listener());
};

export const useOutput = () =>
  useSyncExternalStore(
    listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => entries,
    () => EMPTY
  );
