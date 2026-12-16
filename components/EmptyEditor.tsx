'use client';

import Image from 'next/image';

import { keybindingParts } from '@/lib/keybindings';

import styles from '@/styles/EmptyEditor.module.css';

const shortcuts = [
  { label: 'Show All Commands', keybinding: 'Ctrl+Shift+P' },
  { label: 'Go to File', keybinding: 'Ctrl+P' },
  { label: 'Find in Files', keybinding: 'Ctrl+Shift+F' },
  { label: 'Toggle Terminal', keybinding: 'Ctrl+`' },
  { label: 'Reopen Closed Editor', keybinding: 'Alt+Shift+T' },
  { label: 'Change Color Theme', keybinding: 'K T' },
];

// Shown in place of the page when every tab is closed, like VS Code's
// empty editor watermark
const EmptyEditor = () => (
  <div className={styles.empty}>
    <Image
      src="/logos/vscode_icon.svg"
      alt=""
      width={140}
      height={140}
      className={styles.logo}
    />
    <dl className={styles.shortcuts}>
      {shortcuts.map(({ label, keybinding }) => (
        <div key={label} className={styles.shortcut}>
          <dt>{label}</dt>
          <dd>
            {keybindingParts(keybinding).map((key, i) => (
              <kbd key={i} className={styles.key} suppressHydrationWarning>
                {key}
              </kbd>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

export default EmptyEditor;
