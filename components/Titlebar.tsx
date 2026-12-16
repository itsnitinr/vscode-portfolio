'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import {
  VscArrowLeft,
  VscArrowRight,
  VscChromeClose,
  VscChromeMaximize,
  VscChromeMinimize,
  VscLayoutPanel,
  VscLayoutPanelOff,
  VscLayoutSidebarLeft,
  VscLayoutSidebarLeftOff,
  VscSearch,
} from 'react-icons/vsc';

import Menu, { type MenuEntry } from '@/components/Menu';
import { useCommands, type Command } from '@/lib/commands';
import { useFormatKeybinding } from '@/lib/keybindings';
import { notify } from '@/lib/notifications';
import { openPalette, togglePanel, toggleSidebar, useWorkbench } from '@/lib/workbench';
import { profile, routes } from '@/portfolio.config';

import styles from '@/styles/Titlebar.module.css';

const repositoryName = profile.repository.split('/').pop() ?? 'portfolio';

// Menu contents by command id, mirroring VS Code's menu bar
const MENUS: { label: string; items: (string | 'separator')[] }[] = [
  {
    label: 'File',
    items: [
      'workbench.action.quickOpen',
      'workbench.action.reopenClosedEditor',
      'separator',
      'workbench.action.openSettings',
      'workbench.action.selectTheme',
      'separator',
      'workbench.action.closeActiveEditor',
      'workbench.action.closeAllEditors',
      'separator',
      'workbench.action.reloadWindow',
    ],
  },
  {
    label: 'Edit',
    items: ['workbench.view.search', 'separator', 'contact.copyEmail', 'contact.copyLink'],
  },
  {
    label: 'View',
    items: [
      'workbench.action.showCommands',
      'separator',
      'workbench.view.explorer',
      'workbench.view.search',
      'workbench.view.extensions',
      'separator',
      'workbench.actions.view.problems',
      'workbench.action.output.toggleOutput',
      'workbench.action.terminal.toggleTerminal',
      'separator',
      'workbench.action.toggleSidebarVisibility',
      'workbench.action.togglePanel',
      'workbench.action.toggleMaximizedPanel',
      'workbench.action.toggleStatusbarVisibility',
      'editor.action.toggleMinimap',
      'breadcrumbs.toggle',
      'separator',
      'workbench.action.toggleZenMode',
      'workbench.action.toggleFullScreen',
      'workbench.action.resetViewLocations',
    ],
  },
  {
    label: 'Go',
    items: [
      'workbench.action.navigateBack',
      'workbench.action.navigateForward',
      'separator',
      ...routes.map(route => `go.${route.label.toLowerCase()}`),
      'separator',
      'workbench.action.quickOpen',
      'workbench.action.gotoSymbol',
    ],
  },
  {
    label: 'Run',
    items: ['workbench.action.debug.start', 'workbench.action.terminal.runFetch'],
  },
  {
    label: 'Terminal',
    items: ['workbench.action.terminal.toggleTerminal', 'workbench.action.terminal.clear'],
  },
  {
    label: 'Help',
    items: [
      'workbench.action.showCommands',
      'separator',
      'workbench.action.openRepository',
      'workbench.action.openIssueReporter',
      'separator',
      'workbench.action.showAboutDialog',
    ],
  },
];

// Titles in menus drop the "Go to" prefix where VS Code does
const menuLabel = (command: Command) =>
  command.id.startsWith('go.') ? command.title.replace('Go to ', '') : command.title;

const MenuBar = () => {
  const commands = useCommands();
  const [open, setOpen] = useState<{ index: number; x: number; y: number } | null>(null);
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const openIndex = open?.index ?? null;

  const close = useCallback(() => setOpen(null), []);

  const setOpenIndex = (index: number | null) => {
    const rect = index === null ? null : buttonsRef.current[index]?.getBoundingClientRect();
    setOpen(rect && index !== null ? { index, x: rect.left, y: rect.bottom + 2 } : null);
  };

  const entriesFor = (index: number): MenuEntry[] =>
    MENUS[index].items.flatMap<MenuEntry>(id => {
      if (id === 'separator') return ['separator'];
      const command = commands.find(c => c.id === id);
      return command
        ? [
            {
              label: menuLabel(command),
              run: command.run,
              keybinding: command.keybinding,
              checked: command.checked,
            },
          ]
        : [];
    });

  return (
    <div className={styles.menubar} role="menubar" aria-label="Application menu">
      {MENUS.map((menu, index) => (
        <button
          key={menu.label}
          ref={el => {
            buttonsRef.current[index] = el;
          }}
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={openIndex === index}
          className={`${styles.menubarItem} ${openIndex === index ? styles.open : ''}`}
          // Open on press, like a native menu bar
          onPointerDown={e => {
            if (e.button !== 0) return;
            e.preventDefault();
            setOpenIndex(openIndex === index ? null : index);
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
              e.preventDefault();
              setOpenIndex(index);
            }
          }}
          // Once a menu is open, hovering another title switches to it
          onPointerEnter={() => openIndex !== null && setOpenIndex(index)}
        >
          {menu.label}
        </button>
      ))}
      {open && (
        <Menu
          key={open.index}
          label={MENUS[open.index].label}
          entries={entriesFor(open.index)}
          x={open.x}
          y={open.y}
          onClose={close}
          onNavigateSideways={direction =>
            setOpenIndex((open.index + direction + MENUS.length) % MENUS.length)
          }
        />
      )}
    </div>
  );
};

const Titlebar = () => {
  const { sidebarVisible, panelVisible } = useWorkbench();
  const formatKeybinding = useFormatKeybinding();

  return (
    <header className={styles.titlebar}>
      <div className={styles.left}>
        <Image
          src="/logos/vscode_icon.svg"
          alt=""
          height={16}
          width={16}
          className={styles.appIcon}
          priority
        />
        <MenuBar />
      </div>

      <div className={styles.center}>
        <div className={styles.navigation}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => window.history.back()}
            aria-label="Go Back"
            title="Go Back"
          >
            <VscArrowLeft size={16} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => window.history.forward()}
            aria-label="Go Forward"
            title="Go Forward"
          >
            <VscArrowRight size={16} />
          </button>
        </div>
        <button
          type="button"
          className={styles.commandCenter}
          onClick={() => openPalette('files')}
          title={`Search ${repositoryName} (${formatKeybinding('Ctrl+P')})`}
        >
          <VscSearch size={14} aria-hidden />
          <span className={styles.commandCenterLabel}>{repositoryName}</span>
        </button>
      </div>

      <div className={styles.right}>
        <div className={styles.layoutControls}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={toggleSidebar}
            aria-label="Toggle Primary Side Bar"
            aria-pressed={sidebarVisible}
            title={`Toggle Primary Side Bar (${formatKeybinding('Ctrl+B')})`}
          >
            {sidebarVisible ? (
              <VscLayoutSidebarLeft size={16} />
            ) : (
              <VscLayoutSidebarLeftOff size={16} />
            )}
          </button>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => togglePanel()}
            aria-label="Toggle Panel"
            aria-pressed={panelVisible}
            title={`Toggle Panel (${formatKeybinding('Ctrl+J')})`}
          >
            {panelVisible ? <VscLayoutPanel size={16} /> : <VscLayoutPanelOff size={16} />}
          </button>
        </div>
        {/* Decorative window controls; this window can't really be closed */}
        <div className={styles.windowControls}>
          <span className={styles.windowControl} aria-hidden>
            <VscChromeMinimize size={16} />
          </span>
          <span className={styles.windowControl} aria-hidden>
            <VscChromeMaximize size={16} />
          </span>
          <button
            type="button"
            className={`${styles.windowControl} ${styles.close}`}
            aria-label="Close Window"
            onClick={() =>
              notify('Leaving so soon? There’s more to explore. Try Ctrl+P.', {
                timeout: 4000,
              })
            }
          >
            <VscChromeClose size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Titlebar;
