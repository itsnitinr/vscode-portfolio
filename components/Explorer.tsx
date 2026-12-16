'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  VscClose,
  VscCloseAll,
  VscCollapseAll,
  VscSymbolClass,
  VscSymbolField,
  VscSymbolMethod,
} from 'react-icons/vsc';

import FileIcon, { getTabTitle } from '@/components/FileIcon';
import Pane, { PaneAction } from '@/components/Pane';
import {
  getRoute,
  openTab,
  pinTab,
  useEditorActions,
  useEditorTabs,
} from '@/lib/editorTabs';
import { revealHeading, usePageHeadings } from '@/lib/headings';
import { hideSidebar } from '@/lib/workbench';
import { fileRoutes, profile } from '@/portfolio.config';

import styles from '@/styles/Explorer.module.css';

const repositoryName = profile.repository.split('/').pop() ?? 'portfolio';

const HEADING_ICONS = {
  1: VscSymbolClass,
  2: VscSymbolMethod,
  3: VscSymbolField,
};

// On phones the side bar covers the page, so close it after picking a file
const closeOnSmallScreens = () => {
  if (window.matchMedia('(max-width: 768px)').matches) hideSidebar();
};

const OpenEditors = () => {
  const pathname = usePathname();
  const { tabs } = useEditorTabs();
  const editor = useEditorActions();

  return (
    <Pane
      title="Open Editors"
      badge={tabs.length}
      defaultOpen={false}
      actions={
        <PaneAction label="Close All Editors" onClick={editor.closeAll}>
          <VscCloseAll size={16} />
        </PaneAction>
      }
    >
      {tabs.length === 0 && <p className={styles.empty}>No open editors</p>}
      <ul className={styles.list}>
        {tabs.map(({ path, preview }) => {
          const route = getRoute(path);
          if (!route) return null;
          return (
            <li key={path} className={styles.openEditor}>
              <Link
                href={path}
                className={`${styles.row} ${path === pathname ? styles.active : ''}`}
                onClick={() => {
                  openTab(path, { after: pathname });
                  closeOnSmallScreens();
                }}
              >
                <FileIcon route={route} size={16} />
                <span className={`${styles.name} ${preview ? styles.preview : ''}`}>
                  {getTabTitle(route)}
                </span>
                {route.file && <span className={styles.folder}>{repositoryName}</span>}
              </Link>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => editor.close(path)}
                aria-label={`Close ${getTabTitle(route)}`}
                title="Close"
              >
                <VscClose size={14} />
              </button>
            </li>
          );
        })}
      </ul>
    </Pane>
  );
};

const Files = ({ activePath }: { activePath: string | null }) => {
  const pathname = usePathname();

  return (
    <Pane title={repositoryName} grow>
      <ul className={styles.list} role="tree" aria-label="Files">
        {fileRoutes.map(route => (
          <li key={route.path} role="treeitem" aria-selected={route.path === activePath}>
            <Link
              href={route.path}
              className={`${styles.row} ${styles.file} ${
                route.path === activePath ? styles.active : ''
              }`}
              // Single click previews the file, double click keeps it open
              onClick={() => {
                openTab(route.path, { after: pathname });
                closeOnSmallScreens();
              }}
              onDoubleClick={() => pinTab(route.path)}
            >
              <FileIcon route={route} size={16} />
              <span className={styles.name}>{route.file.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Pane>
  );
};

const Outline = () => {
  const { headings, activeIndex } = usePageHeadings();

  return (
    <Pane
      title="Outline"
      defaultOpen={false}
      actions={
        <PaneAction
          label="Scroll to Top"
          onClick={() => document.getElementById('main-editor')?.scrollTo({ top: 0 })}
        >
          <VscCollapseAll size={16} />
        </PaneAction>
      }
    >
      {headings.length === 0 ? (
        <p className={styles.empty}>No symbols found in this page.</p>
      ) : (
        <ul className={styles.list}>
          {headings.map((heading, i) => {
            const Icon = HEADING_ICONS[heading.level];
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`${styles.row} ${i === activeIndex ? styles.current : ''}`}
                  style={{ paddingLeft: 8 + (heading.level - 1) * 12 }}
                  onClick={() => revealHeading(heading.element)}
                >
                  <Icon size={16} className={styles.symbolIcon} aria-hidden />
                  <span className={styles.name}>{heading.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Pane>
  );
};

const Explorer = () => {
  const pathname = usePathname();
  const { tabs, hydrated } = useEditorTabs();

  // Only highlight the current file while its tab is open
  const activePath =
    !hydrated || tabs.some(tab => tab.path === pathname) ? pathname : null;

  return (
    <div className={styles.explorer}>
      <OpenEditors />
      <Files activePath={activePath} />
      <Outline />
    </div>
  );
};

export default Explorer;
