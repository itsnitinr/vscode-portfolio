'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useDeferredValue, useEffect, useRef, useState } from 'react';
import {
  VscCaseSensitive,
  VscChevronRight,
  VscClearAll,
  VscWholeWord,
} from 'react-icons/vsc';

import FileIcon, { getTabTitle } from '@/components/FileIcon';
import { getRoute, openTab } from '@/lib/editorTabs';
import { revealText } from '@/lib/headings';
import { searchPortfolio, type SearchMatch } from '@/lib/searchIndex';
import { hideSidebar, useWorkbench } from '@/lib/workbench';

import styles from '@/styles/SearchView.module.css';

// Long lines are trimmed around the match so it stays visible
const CONTEXT = 24;

const Preview = ({ match }: { match: SearchMatch }) => {
  const { line, start, end } = match;
  const from = Math.max(0, start - CONTEXT);
  return (
    <span className={styles.preview}>
      {from > 0 && '…'}
      {line.slice(from, start)}
      <mark className={styles.match}>{line.slice(start, end)}</mark>
      {line.slice(end)}
    </span>
  );
};

const ToggleButton = ({
  label,
  pressed,
  onToggle,
  children,
}: {
  label: string;
  pressed: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    className={styles.toggle}
    aria-pressed={pressed}
    aria-label={label}
    title={label}
    onClick={onToggle}
  >
    {children}
  </button>
);

const SearchView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { focusRequest, sideView, sidebarVisible } = useWorkbench();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (sidebarVisible && sideView === 'search') {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [focusRequest, sideView, sidebarVisible]);

  const results = searchPortfolio(deferredQuery, { matchCase, wholeWord });
  const matchCount = results.reduce((sum, result) => sum + result.matches.length, 0);

  const openMatch = (path: string, match: SearchMatch) => {
    openTab(path, { after: pathname });
    if (path !== pathname) router.push(path);
    // Let the new page render before looking for the match
    setTimeout(() => revealText(match.line, match.start, match.end), path === pathname ? 0 : 150);
    if (window.matchMedia('(max-width: 768px)').matches) hideSidebar();
  };

  const toggleCollapsed = (path: string) =>
    setCollapsed(current => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  return (
    <div className={styles.search}>
      <div className={styles.inputRow}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Escape') setQuery('');
          }}
          placeholder="Search"
          aria-label="Search portfolio"
          className={styles.input}
          spellCheck={false}
          autoComplete="off"
        />
        <div className={styles.toggles}>
          <ToggleButton
            label="Match Case"
            pressed={matchCase}
            onToggle={() => setMatchCase(!matchCase)}
          >
            <VscCaseSensitive size={16} />
          </ToggleButton>
          <ToggleButton
            label="Match Whole Word"
            pressed={wholeWord}
            onToggle={() => setWholeWord(!wholeWord)}
          >
            <VscWholeWord size={16} />
          </ToggleButton>
        </div>
      </div>

      {deferredQuery.trim() && (
        <div className={styles.summary} role="status">
          <span>
            {matchCount === 0
              ? 'No results found.'
              : `${matchCount} result${matchCount === 1 ? '' : 's'} in ${results.length} file${
                  results.length === 1 ? '' : 's'
                }`}
          </span>
          {query && (
            <button
              type="button"
              className={styles.clear}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear Search Results"
              title="Clear Search Results"
            >
              <VscClearAll size={16} />
            </button>
          )}
        </div>
      )}

      {!deferredQuery.trim() && (
        <p className={styles.hint}>
          Search the about page, projects, skills and contact details. Try
          &ldquo;react&rdquo; or &ldquo;video&rdquo;.
        </p>
      )}

      <ul className={styles.results}>
        {results.map(result => {
          const route = getRoute(result.path);
          if (!route) return null;
          const isCollapsed = collapsed.has(result.path);
          return (
            <li key={result.path}>
              <button
                type="button"
                className={styles.file}
                onClick={() => toggleCollapsed(result.path)}
                aria-expanded={!isCollapsed}
              >
                <VscChevronRight
                  size={16}
                  className={`${styles.chevron} ${isCollapsed ? '' : styles.open}`}
                  aria-hidden
                />
                <FileIcon route={route} size={16} />
                <span className={styles.fileName}>{getTabTitle(route)}</span>
                <span className={styles.count}>{result.matches.length}</span>
              </button>
              {!isCollapsed && (
                <ul>
                  {result.matches.map((match, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className={styles.matchRow}
                        onClick={() => openMatch(result.path, match)}
                        title={match.line}
                      >
                        <Preview match={match} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default SearchView;
