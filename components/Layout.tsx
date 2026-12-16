'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

import ActivityBar from '@/components/ActivityBar';
import Breadcrumbs from '@/components/Breadcrumbs';
import CommandPalette from '@/components/CommandPalette';
import EmptyEditor from '@/components/EmptyEditor';
import Minimap from '@/components/Minimap';
import Notifications from '@/components/Notifications';
import Panel from '@/components/Panel';
import SideBar from '@/components/SideBar';
import Statusbar from '@/components/Statusbar';
import Tabsbar from '@/components/Tabsbar';
import Titlebar from '@/components/Titlebar';
import { useCommands } from '@/lib/commands';
import { getRoute, openTab, restoreActiveTab, useEditorTabs } from '@/lib/editorTabs';
import { EDITOR_ID } from '@/lib/headings';
import { isChord, isTypingTarget, matchesKeybinding } from '@/lib/keybindings';
import { notify } from '@/lib/notifications';
import { log } from '@/lib/output';
import { applySettings, getSettings, useSettings } from '@/lib/settings';
import { completeStep } from '@/lib/walkthrough';
import { hideSidebar, toggleZenMode, useWorkbench } from '@/lib/workbench';

import styles from '@/styles/Layout.module.css';

const CHORD_TIMEOUT = 2000;

// Runs commands from their keybindings, including two-key chords like "G H"
const useKeybindings = (paletteOpen: boolean) => {
  const commands = useCommands();
  const { zenMode } = useWorkbench();
  const chordRef = useRef<{ key: string; timer: ReturnType<typeof setTimeout> } | null>(null);

  useEffect(() => {
    const chordStarts = new Set(
      commands.flatMap(c => (c.keybinding && isChord(c.keybinding) ? [c.keybinding[0]] : []))
    );

    const clearChord = () => {
      if (chordRef.current) clearTimeout(chordRef.current.timer);
      chordRef.current = null;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // The palette handles its own keys
      if (paletteOpen || e.defaultPrevented) return;

      if (e.key === 'Escape' && zenMode) {
        toggleZenMode();
        return;
      }

      // Single presses with modifiers work everywhere, even while typing.
      // F11 is left to the browser's own full screen.
      const direct = commands.find(
        c => c.keybinding && c.keybinding !== 'F11' && matchesKeybinding(e, c.keybinding)
      );
      if (direct) {
        e.preventDefault();
        clearChord();
        direct.run();
        return;
      }

      // Chords are plain keys only, and never fire while the user is typing
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      const key = e.key.toUpperCase();

      if (chordRef.current) {
        const binding = `${chordRef.current.key} ${key}`;
        const command = commands.find(c => c.keybinding === binding);
        clearChord();
        if (command) {
          e.preventDefault();
          command.run();
          return;
        }
      }

      if (chordStarts.has(key)) {
        clearChord();
        chordRef.current = { key, timer: setTimeout(clearChord, CHORD_TIMEOUT) };
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearChord();
    };
  }, [commands, paletteOpen, zenMode]);
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const { tabs, hydrated } = useEditorTabs();
  const workbench = useWorkbench();
  const settings = useSettings();
  const previousPathRef = useRef<string | null>(null);
  const scrollPositionsRef = useRef(new Map<string, number>());
  const [notificationCenterOpen, setNotificationCenterOpen] = useState(false);

  useKeybindings(workbench.palette !== null);

  // Settings were applied by the boot script; this also sets the theme color
  useEffect(() => {
    applySettings(getSettings());
    log(`Portfolio started. Press Ctrl+Shift+P for commands.`);
  }, []);

  // Every page you land on gets a tab, however you got there (links inside
  // pages, back/forward). Restoring a session respects a saved empty editor.
  useEffect(() => {
    if (previousPathRef.current === pathname) return;
    if (previousPathRef.current === null) {
      restoreActiveTab(pathname);
    } else {
      openTab(pathname, { after: previousPathRef.current });
    }
    previousPathRef.current = pathname;
    const route = getRoute(pathname);
    if (route?.label === 'About') completeStep('about');
    if (route?.label === 'Projects') completeStep('projects');
    log(`Opened ${route?.file?.name ?? route?.label ?? pathname}`);
  }, [pathname]);

  // Each tab remembers its own scroll position
  useEffect(() => {
    const main = document.getElementById(EDITOR_ID);
    if (main) main.scrollTop = scrollPositionsRef.current.get(pathname) ?? 0;
  }, [pathname]);

  // Zen mode hides everything but the editor; say how to get out
  useEffect(() => {
    if (workbench.zenMode) {
      notify('Zen Mode: press Escape or Ctrl+K Z to exit.', { timeout: 3000 });
    }
  }, [workbench.zenMode]);

  const showEmptyEditor = hydrated && tabs.length === 0;
  const activePath = !hydrated || tabs.some(tab => tab.path === pathname) ? pathname : null;
  const { zenMode } = workbench;
  const showSidebar = workbench.sidebarVisible && !zenMode;
  const showPanel = workbench.panelVisible && !zenMode;
  const editorHidden = showPanel && workbench.panelMaximized;

  return (
    <div
      className={styles.workbench}
      data-zen={zenMode || undefined}
      data-smooth-scrolling={settings['editor.smoothScrolling'] || undefined}
    >
      {!zenMode && <Titlebar />}
      <div className={styles.main}>
        {!zenMode && <ActivityBar activePath={activePath} />}
        {showSidebar && (
          <>
            <SideBar />
            {/* Tapping the page closes the overlaid side bar on phones */}
            <div className={styles.scrim} onClick={hideSidebar} aria-hidden />
          </>
        )}
        <div className={styles.editorArea}>
          <div className={styles.editorGroup} hidden={editorHidden}>
            {!zenMode && <Tabsbar />}
            {!showEmptyEditor && settings['breadcrumbs.enabled'] && !zenMode && <Breadcrumbs />}
            <div className={styles.editorBody}>
              <main
                id={EDITOR_ID}
                className={styles.content}
                tabIndex={-1}
                onScroll={e => scrollPositionsRef.current.set(pathname, e.currentTarget.scrollTop)}
              >
                <div className={showEmptyEditor ? `${styles.page} ${styles.pageEmpty}` : styles.page}>
                  {showEmptyEditor ? <EmptyEditor /> : children}
                </div>
              </main>
              {settings['editor.minimap.enabled'] && !showEmptyEditor && !zenMode && <Minimap />}
            </div>
          </div>
          {showPanel && <Panel />}
        </div>
      </div>
      {settings['workbench.statusBar.visible'] && !zenMode && (
        <Statusbar
          notificationsOpen={notificationCenterOpen}
          onToggleNotifications={() => setNotificationCenterOpen(open => !open)}
        />
      )}
      {workbench.palette && (
        <CommandPalette key={workbench.palette} initialMode={workbench.palette} />
      )}
      <Notifications
        centerOpen={notificationCenterOpen}
        onCloseCenter={() => setNotificationCenterOpen(false)}
      />
    </div>
  );
};

export default Layout;
