import { useSyncExternalStore } from 'react';

// Keybindings are written VS Code style: "Ctrl+Shift+P" for a single press,
// "G H" for a chord of two plain key presses. "Ctrl" means Cmd on macOS.

export const isMac = () =>
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

const noopSubscribe = () => () => {};

// Platform-aware formatting for UI that's rendered on the server too: the
// server and the first client render use the non-Mac labels so hydration
// matches, then Mac visitors see ⌘ and friends.
export const useIsMac = () => useSyncExternalStore(noopSubscribe, isMac, () => false);

export const useFormatKeybinding = () => {
  const mac = useIsMac();
  return (keybinding: string) => formatKeybinding(keybinding, mac);
};

const MAC_SYMBOLS: Record<string, string> = {
  Ctrl: '⌘',
  Alt: '⌥',
  Shift: '⇧',
};

// Splits a keybinding into the keys to draw, e.g. "Ctrl+Shift+P" becomes
// ["Ctrl", "Shift", "P"] (["⌘", "⇧", "P"] on macOS) and "K T" ["K", "T"]
export const keybindingParts = (keybinding: string, mac = isMac()) =>
  keybinding
    .split(/[+ ]/)
    .map(key => (mac ? (MAC_SYMBOLS[key] ?? key) : key));

export const formatKeybinding = (keybinding: string, mac = isMac()) =>
  mac
    ? keybindingParts(keybinding, true).join(keybinding.includes(' ') ? ' ' : '')
    : keybinding;

const CODE_FOR_KEY: Record<string, string> = {
  '`': 'Backquote',
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  '\\': 'Backslash',
  '[': 'BracketLeft',
  ']': 'BracketRight',
  '-': 'Minus',
  '=': 'Equal',
  Enter: 'Enter',
  Escape: 'Escape',
};

const codeFor = (key: string) => {
  if (/^[A-Z]$/.test(key)) return `Key${key}`;
  if (/^[0-9]$/.test(key)) return `Digit${key}`;
  return CODE_FOR_KEY[key] ?? key;
};

export const isChord = (keybinding: string) => keybinding.includes(' ');

// Whether a keydown matches a single-press keybinding like "Ctrl+Shift+E".
// Uses physical key codes so it works across keyboard layouts and when Shift
// changes the typed character.
export const matchesKeybinding = (e: KeyboardEvent, keybinding: string) => {
  if (isChord(keybinding)) return false;

  const parts = keybinding.split('+');
  const key = parts[parts.length - 1];
  const modifiers = new Set(parts.slice(0, -1));
  const ctrl = isMac() ? e.metaKey : e.ctrlKey;

  return (
    ctrl === modifiers.has('Ctrl') &&
    e.shiftKey === modifiers.has('Shift') &&
    e.altKey === modifiers.has('Alt') &&
    (e.code === codeFor(key) || e.key === key)
  );
};

export const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.closest('input, textarea, select') !== null);
