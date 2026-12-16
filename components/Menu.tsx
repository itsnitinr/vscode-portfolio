'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { VscCheck } from 'react-icons/vsc';

import { formatKeybinding } from '@/lib/keybindings';

import styles from '@/styles/Menu.module.css';

export type MenuEntry =
  | 'separator'
  | {
      label: string;
      run: () => void;
      keybinding?: string;
      checked?: boolean;
      disabled?: boolean;
    };

interface MenuProps {
  entries: MenuEntry[];
  // Viewport coordinates of the menu's top-left corner
  x: number;
  y: number;
  onClose: () => void;
  // Arrow keys past the menu's edge, used by the menu bar to switch menus
  onNavigateSideways?: (direction: -1 | 1) => void;
  label?: string;
}

// A floating menu used by the menu bar and context menus. Handles keyboard
// navigation, closes on outside click or Escape, and stays inside the viewport.
const Menu = ({ entries, x, y, onClose, onNavigateSideways, label }: MenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x, y });
  const [activeIndex, setActiveIndex] = useState(-1);

  const items = entries.flatMap((entry, index) =>
    entry === 'separator' || entry.disabled ? [] : [index]
  );

  // Flip the menu back into view when it would overflow the window
  useLayoutEffect(() => {
    const menu = ref.current;
    if (!menu) return;
    const { width, height } = menu.getBoundingClientRect();
    setPosition({
      x: Math.max(4, Math.min(x, window.innerWidth - width - 4)),
      y: y + height > window.innerHeight - 4 ? Math.max(4, y - height) : y,
    });
  }, [x, y]);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const onBlur = () => onClose();
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onBlur);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onBlur);
    };
  }, [onClose]);

  useEffect(() => {
    if (activeIndex === -1) return;
    ref.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.focus();
  }, [activeIndex]);

  const run = (entry: MenuEntry) => {
    if (entry === 'separator' || entry.disabled) return;
    onClose();
    entry.run();
  };

  const move = (step: 1 | -1) => {
    if (items.length === 0) return;
    const position = items.indexOf(activeIndex);
    const next =
      position === -1
        ? step === 1
          ? 0
          : items.length - 1
        : (position + step + items.length) % items.length;
    setActiveIndex(items[next]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        move(-1);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(items[0]);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(items[items.length - 1]);
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (onNavigateSideways) {
          e.preventDefault();
          onNavigateSideways(e.key === 'ArrowLeft' ? -1 : 1);
        }
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        onClose();
        break;
      case 'Tab':
        e.preventDefault();
        onClose();
        break;
      case 'Enter':
      case ' ':
        if (activeIndex !== -1) {
          e.preventDefault();
          run(entries[activeIndex]);
        }
        break;
    }
  };

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      className={styles.menu}
      style={{ left: position.x, top: position.y }}
      onKeyDown={handleKeyDown}
      onContextMenu={e => e.preventDefault()}
    >
      {entries.map((entry, index) =>
        entry === 'separator' ? (
          <div key={index} role="separator" className={styles.separator} />
        ) : (
          <button
            key={index}
            type="button"
            data-index={index}
            role={entry.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
            aria-checked={entry.checked}
            aria-disabled={entry.disabled}
            tabIndex={-1}
            className={`${styles.item} ${index === activeIndex ? styles.active : ''}`}
            onClick={() => run(entry)}
            onPointerMove={() => !entry.disabled && setActiveIndex(index)}
          >
            <span className={styles.check}>
              {entry.checked && <VscCheck size={14} aria-hidden />}
            </span>
            <span className={styles.label}>{entry.label}</span>
            {entry.keybinding && (
              <span className={styles.keybinding}>
                {formatKeybinding(entry.keybinding)}
              </span>
            )}
          </button>
        )
      )}
    </div>
  );
};

export default Menu;
