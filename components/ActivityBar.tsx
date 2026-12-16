'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { IconType } from 'react-icons';
import { VscExtensions, VscFiles, VscSearch } from 'react-icons/vsc';

import { EXTENSION_PATH_PREFIX, openTab } from '@/lib/editorTabs';
import { useFormatKeybinding } from '@/lib/keybindings';
import { hideSidebar, toggleSideView, useWorkbench, type SideView } from '@/lib/workbench';
import { extensions, routes, type Route } from '@/portfolio.config';

import styles from '@/styles/ActivityBar.module.css';

const views: { id: SideView; icon: IconType; label: string; keybinding: string }[] = [
  { id: 'explorer', icon: VscFiles, label: 'Explorer', keybinding: 'Ctrl+Shift+E' },
  { id: 'search', icon: VscSearch, label: 'Search', keybinding: 'Ctrl+Shift+F' },
];

const extensionsView = {
  id: 'extensions' as const,
  icon: VscExtensions,
  label: 'Extensions',
  keybinding: 'Ctrl+Shift+X',
};

const topRoutes = routes.filter(route => route.activityBar === 'top');
const bottomRoutes = routes.filter(route => route.activityBar === 'bottom');

const isSmallScreen = () => window.matchMedia('(max-width: 768px)').matches;

interface ActivityBarProps {
  activePath: string | null;
}

const ActivityBar = ({ activePath }: ActivityBarProps) => {
  const pathname = usePathname();
  const { sideView, sidebarVisible } = useWorkbench();
  const formatKeybinding = useFormatKeybinding();

  const renderView = ({ id, icon: Icon, label, keybinding }: (typeof views)[number]) => {
    const isActive = sidebarVisible && sideView === id;
    return (
      <button
        key={id}
        type="button"
        className={styles.item}
        onClick={() => toggleSideView(id)}
        aria-label={label}
        aria-pressed={isActive}
        title={`${label} (${formatKeybinding(keybinding)})`}
      >
        <Icon size={24} className={styles.icon} />
        {id === 'extensions' && (
          <span className={styles.badge} aria-label={`${extensions.length} installed`}>
            {extensions.length}
          </span>
        )}
      </button>
    );
  };

  const renderRoute = ({ icon: Icon, path, label, shortcut }: Route) => (
    <Link
      href={path}
      key={path}
      className={styles.item}
      aria-label={label}
      title={shortcut ? `${label} (G ${shortcut.toUpperCase()})` : label}
      aria-current={activePath === path ? 'page' : undefined}
      onNavigate={() => {
        openTab(path, { after: pathname });
        // The side bar covers the page on phones; get it out of the way
        if (isSmallScreen()) hideSidebar();
      }}
    >
      <Icon size={24} className={styles.icon} />
    </Link>
  );

  const extensionPageOpen = activePath?.startsWith(EXTENSION_PATH_PREFIX);

  return (
    <nav className={styles.activityBar} aria-label="Activity bar">
      <div className={styles.group}>
        {views.map(renderView)}
        {topRoutes.map(renderRoute)}
        <div className={extensionPageOpen ? styles.hasPage : undefined}>
          {renderView(extensionsView)}
        </div>
      </div>
      <div className={styles.group}>{bottomRoutes.map(renderRoute)}</div>
    </nav>
  );
};

export default ActivityBar;
