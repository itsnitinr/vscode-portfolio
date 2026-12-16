'use client';

import type { IconType } from 'react-icons';
import {
  VscAccount,
  VscCode,
  VscListFlat,
  VscMail,
  VscSearch,
  VscSymbolColor,
} from 'react-icons/vsc';

import { useEditorActions } from '@/lib/editorTabs';
import { useFormatKeybinding } from '@/lib/keybindings';
import { openPalette, showSideView } from '@/lib/workbench';

import styles from '@/styles/HomePage.module.css';

interface StartItem {
  label: string;
  icon: IconType;
  keybinding: string;
  run: (open: (path: string) => void) => void;
}

const START: StartItem[] = [
  { label: 'View Projects...', icon: VscCode, keybinding: 'G P', run: open => open('/projects') },
  { label: 'About Me...', icon: VscAccount, keybinding: 'G A', run: open => open('/about') },
  { label: 'Get in Touch...', icon: VscMail, keybinding: 'G C', run: open => open('/contact') },
  { label: 'Search the Portfolio...', icon: VscSearch, keybinding: 'Ctrl+Shift+F', run: () => showSideView('search', { focus: true }) },
  { label: 'Change Color Theme...', icon: VscSymbolColor, keybinding: 'K T', run: () => openPalette('themes') },
  { label: 'Show All Commands...', icon: VscListFlat, keybinding: 'Ctrl+Shift+P', run: () => openPalette('commands') },
];

// The "Start" list of the Welcome page
const WelcomeStart = () => {
  const editor = useEditorActions();
  const formatKeybinding = useFormatKeybinding();

  return (
    <ul className={styles.list}>
      {START.map(({ label, icon: Icon, keybinding, run }) => (
        <li key={label}>
          <button
            type="button"
            className={styles.startItem}
            onClick={() => run(path => editor.open(path, { pin: true }))}
          >
            <Icon size={16} className={styles.startIcon} aria-hidden />
            <span className={styles.startLabel}>{label}</span>
            <span className={styles.startKey}>{formatKeybinding(keybinding)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default WelcomeStart;
