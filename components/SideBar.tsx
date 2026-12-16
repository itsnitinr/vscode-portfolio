'use client';

import { useRef } from 'react';
import { VscClose } from 'react-icons/vsc';

import Explorer from '@/components/Explorer';
import ExtensionsPanel from '@/components/ExtensionsPanel';
import Sash from '@/components/Sash';
import SearchView from '@/components/SearchView';
import {
  SIDEBAR_WIDTH,
  getWorkbench,
  hideSidebar,
  setSidebarWidth,
  useWorkbench,
  type SideView,
} from '@/lib/workbench';

import styles from '@/styles/SideBar.module.css';

const TITLES: Record<SideView, string> = {
  explorer: 'Explorer',
  search: 'Search',
  extensions: 'Extensions',
};

// The primary side bar. Every view stays mounted while hidden so it keeps
// its state (expanded sections, search query) when switching views.
const SideBar = () => {
  const { sideView } = useWorkbench();
  const startWidthRef = useRef<number>(SIDEBAR_WIDTH.default);

  return (
    <aside className={styles.sideBar} aria-label={`${TITLES[sideView]} view`}>
      <div className={styles.header}>
        <h2 className={styles.title}>{TITLES[sideView]}</h2>
        <button
          type="button"
          className={styles.close}
          onClick={hideSidebar}
          aria-label="Close Side Bar"
          title="Close Side Bar"
        >
          <VscClose size={16} />
        </button>
      </div>
      {(Object.keys(TITLES) as SideView[]).map(view => (
        <div key={view} className={styles.view} hidden={view !== sideView}>
          {view === 'explorer' && <Explorer />}
          {view === 'search' && <SearchView />}
          {view === 'extensions' && <ExtensionsPanel />}
        </div>
      ))}
      <Sash
        orientation="vertical"
        label="Resize side bar"
        className={styles.sash}
        onResizeStart={() => {
          startWidthRef.current = getWorkbench().sidebarWidth;
        }}
        onResize={delta => setSidebarWidth(startWidthRef.current + delta)}
        onStep={step => setSidebarWidth(getWorkbench().sidebarWidth + step)}
        onReset={() => setSidebarWidth(SIDEBAR_WIDTH.default)}
      />
    </aside>
  );
};

export default SideBar;
