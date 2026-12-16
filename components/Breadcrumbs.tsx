'use client';

import { usePathname } from 'next/navigation';
import { VscChevronRight, VscSymbolClass, VscSymbolField, VscSymbolMethod } from 'react-icons/vsc';

import FileIcon, { getTabTitle } from '@/components/FileIcon';
import { EXTENSION_PATH_PREFIX, getRoute } from '@/lib/editorTabs';
import { usePageHeadings } from '@/lib/headings';
import { openPalette, showSideView } from '@/lib/workbench';
import { profile } from '@/portfolio.config';

import styles from '@/styles/Breadcrumbs.module.css';

const repositoryName = profile.repository.split('/').pop() ?? 'portfolio';

const SYMBOL_ICONS = {
  1: VscSymbolClass,
  2: VscSymbolMethod,
  3: VscSymbolField,
};

const Breadcrumbs = () => {
  const pathname = usePathname();
  const route = getRoute(pathname);
  const { headings, activeIndex } = usePageHeadings();

  if (!route) return null;

  // The current section, or the page title before scrolling into one
  const symbol = headings[Math.max(activeIndex, 0)];
  const SymbolIcon = symbol && SYMBOL_ICONS[symbol.level];
  const folder = route.file
    ? repositoryName
    : pathname.startsWith(EXTENSION_PATH_PREFIX)
      ? 'extensions'
      : null;

  return (
    <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
      {folder && (
        <>
          <button
            type="button"
            className={styles.crumb}
            onClick={() => showSideView(route.file ? 'explorer' : 'extensions')}
          >
            {folder}
          </button>
          <VscChevronRight className={styles.separator} aria-hidden />
        </>
      )}
      <span className={styles.crumb} aria-current="page">
        <FileIcon route={route} size={14} />
        {getTabTitle(route)}
      </span>
      {symbol && SymbolIcon && (
        <>
          <VscChevronRight className={styles.separator} aria-hidden />
          <button
            type="button"
            className={`${styles.crumb} ${styles.symbol}`}
            onClick={() => openPalette('symbols')}
            title="Go to Symbol in Editor"
          >
            <SymbolIcon size={14} className={styles.symbolIcon} aria-hidden />
            <span className={styles.symbolText}>{symbol.text}</span>
          </button>
        </>
      )}
    </nav>
  );
};

export default Breadcrumbs;
