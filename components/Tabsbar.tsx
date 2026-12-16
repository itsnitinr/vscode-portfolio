'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { VscEllipsis } from 'react-icons/vsc';

import Menu, { type MenuEntry } from '@/components/Menu';
import Tab from '@/components/Tab';
import {
  getRoute,
  moveTab,
  openTab,
  pinTab,
  useEditorActions,
  useEditorTabs,
} from '@/lib/editorTabs';
import { notify } from '@/lib/notifications';
import { updateSetting, useSettings } from '@/lib/settings';

import styles from '@/styles/Tabsbar.module.css';

interface MenuState {
  x: number;
  y: number;
  // The tab that was right-clicked, or null for the "More Actions" menu
  path: string | null;
}

const Tabsbar = () => {
  const pathname = usePathname();
  const { tabs, hydrated } = useEditorTabs();
  const editor = useEditorActions();
  const settings = useSettings();
  const [menu, setMenu] = useState<MenuState | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  // Render all portfolio page tabs before hydration too, so they don't flash
  // in after load. A direct extension/settings link also gets its current tab.
  const visibleTabs =
    hydrated || tabs.some(tab => tab.path === pathname)
      ? tabs
      : [...tabs, { path: pathname, preview: false }];

  // Keep the active tab in view when it changes
  useEffect(() => {
    tabsRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [pathname, tabs.length]);

  const menuEntries = (path: string | null): MenuEntry[] => {
    const target = path ?? pathname;
    const index = tabs.findIndex(tab => tab.path === target);
    const tab = tabs[index];
    const tabEntries: MenuEntry[] = path
      ? [
          { label: 'Close', keybinding: path === pathname ? 'Alt+W' : undefined, run: () => editor.close(path) },
          { label: 'Close Others', run: () => editor.closeOthers(path), disabled: tabs.length < 2 },
          {
            label: 'Close to the Right',
            run: () => editor.closeToTheRight(path),
            disabled: index === -1 || index === tabs.length - 1,
          },
          { label: 'Close All', run: editor.closeAll },
          'separator',
          { label: 'Keep Open', run: () => pinTab(path), disabled: !tab?.preview },
          {
            label: 'Copy Link',
            run: () =>
              navigator.clipboard
                .writeText(new URL(path, window.location.origin).toString())
                .then(() => notify('Copied link to the clipboard.', { severity: 'success', timeout: 3000 })),
          },
        ]
      : [
          { label: 'Close All', run: editor.closeAll, disabled: tabs.length === 0 },
          { label: 'Close Others', run: () => editor.closeOthers(), disabled: tabs.length < 2 },
          { label: 'Reopen Closed Editor', keybinding: 'Alt+Shift+T', run: editor.reopenClosed },
          'separator',
          {
            label: 'Minimap',
            checked: settings['editor.minimap.enabled'],
            run: () => updateSetting('editor.minimap.enabled', !settings['editor.minimap.enabled']),
          },
          {
            label: 'Breadcrumbs',
            checked: settings['breadcrumbs.enabled'],
            run: () => updateSetting('breadcrumbs.enabled', !settings['breadcrumbs.enabled']),
          },
        ];
    return tabEntries;
  };

  return (
    <div className={styles.bar}>
      <div
        ref={tabsRef}
        className={styles.tabs}
        role="tablist"
        aria-label="Open editors"
        // Vertical wheel scrolls the tabs sideways, like VS Code
        onWheel={e => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.currentTarget.scrollLeft += e.deltaY;
          }
        }}
      >
        {visibleTabs.map(({ path, preview }) => {
          const route = getRoute(path);
          if (!route) return null;

          return (
            <Tab
              key={path}
              route={route}
              isActive={path === pathname}
              isPreview={preview}
              onOpen={() => openTab(path, { after: pathname })}
              onPin={() => pinTab(path)}
              onClose={() => editor.close(path)}
              onMove={fromPath => moveTab(fromPath, path)}
              onContextMenu={(x, y) => setMenu({ x, y, path })}
            />
          );
        })}
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.action}
          aria-label="More Actions..."
          title="More Actions..."
          aria-haspopup="menu"
          aria-expanded={menu?.path === null}
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            setMenu({ x: rect.right - 220, y: rect.bottom + 2, path: null });
          }}
        >
          <VscEllipsis size={16} />
        </button>
      </div>
      {menu && (
        <Menu
          label={menu.path ? 'Tab actions' : 'Editor actions'}
          entries={menuEntries(menu.path)}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
        />
      )}
    </div>
  );
};

export default Tabsbar;
