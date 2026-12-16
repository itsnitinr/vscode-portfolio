'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  VscBell,
  VscBellDot,
  VscCheckAll,
  VscError,
  VscRemote,
  VscSourceControl,
  VscSync,
  VscWarning,
} from 'react-icons/vsc';

import { getRoute } from '@/lib/editorTabs';
import { getEditor } from '@/lib/headings';
import { useNotificationHistory } from '@/lib/notifications';
import { useSetting } from '@/lib/settings';
import { getTheme } from '@/lib/themes';
import { openPalette, showPanel } from '@/lib/workbench';
import { profile } from '@/portfolio.config';

import styles from '@/styles/Statusbar.module.css';

const LANGUAGES: Record<string, string> = {
  tsx: 'TypeScript JSX',
  ts: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JavaScript JSX',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
  md: 'Markdown',
};

const languageFor = (path: string) => {
  const route = getRoute(path);
  if (!route) return null;
  if (path === '/settings') return 'JSON with Comments';
  if (!route.file) return 'Extension';
  const extension = route.file.name.split('.').pop() ?? '';
  return LANGUAGES[extension] ?? 'Plain Text';
};

// Fake cursor position that follows how far the page is scrolled
const LINE_HEIGHT = 19;

const CursorPosition = () => {
  const pathname = usePathname();
  const [line, setLine] = useState(1);

  useEffect(() => {
    const editor = getEditor();
    if (!editor) return;
    const update = () => setLine(Math.floor(editor.scrollTop / LINE_HEIGHT) + 1);
    update();
    editor.addEventListener('scroll', update, { passive: true });
    return () => editor.removeEventListener('scroll', update);
  }, [pathname]);

  return (
    <span className={`${styles.item} ${styles.optional}`}>
      Ln {line}, Col 1
    </span>
  );
};

interface StatusbarProps {
  onToggleNotifications: () => void;
  notificationsOpen: boolean;
}

const Statusbar = ({ onToggleNotifications, notificationsOpen }: StatusbarProps) => {
  const pathname = usePathname();
  const themeId = useSetting('workbench.colorTheme');
  const notifications = useNotificationHistory();
  const language = languageFor(pathname);

  return (
    <footer className={styles.statusbar}>
      <div className={styles.side}>
        <button
          type="button"
          className={`${styles.item} ${styles.remote}`}
          onClick={() => openPalette('commands')}
          title="Open a Remote Window… (just kidding, opens the Command Palette)"
          aria-label="Open Command Palette"
        >
          <VscRemote size={14} />
        </button>
        <a
          href={profile.repository}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.item}
          title={`${profile.repository.replace('https://', '')} (Git) - main`}
        >
          <VscSourceControl size={14} aria-hidden />
          <span>main</span>
        </a>
        <span className={`${styles.item} ${styles.optional}`} title="Synchronized">
          <VscSync size={14} aria-hidden />
        </span>
        <button
          type="button"
          className={styles.item}
          onClick={() => showPanel('problems')}
          title="No Problems"
          aria-label="No problems. Show Problems panel"
        >
          <VscError size={14} aria-hidden />
          <span>0</span>
          <VscWarning size={14} aria-hidden />
          <span>0</span>
        </button>
      </div>

      <div className={styles.side}>
        {language && <CursorPosition />}
        {language && (
          <>
            <span className={`${styles.item} ${styles.optional}`}>Spaces: 2</span>
            <span className={`${styles.item} ${styles.optional}`}>UTF-8</span>
            <span className={`${styles.item} ${styles.optional}`}>LF</span>
            <span className={`${styles.item} ${styles.optional}`}>{language}</span>
          </>
        )}
        <button
          type="button"
          className={`${styles.item} ${styles.optional}`}
          onClick={() => openPalette('themes')}
          title="Change Color Theme"
        >
          {getTheme(themeId)?.name}
        </button>
        <span className={`${styles.item} ${styles.optional}`} title="Prettier: formatted">
          <VscCheckAll size={14} aria-hidden />
          <span>Prettier</span>
        </span>
        <button
          type="button"
          className={`${styles.item} ${notificationsOpen ? styles.pressed : ''}`}
          onClick={onToggleNotifications}
          aria-label="Notifications"
          aria-pressed={notificationsOpen}
          title={notifications.length > 0 ? `${notifications.length} Notifications` : 'No Notifications'}
        >
          {notifications.length > 0 ? <VscBellDot size={14} /> : <VscBell size={14} />}
        </button>
      </div>
    </footer>
  );
};

export default Statusbar;
