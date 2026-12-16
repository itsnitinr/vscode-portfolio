'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VscSymbolClass, VscSymbolField, VscSymbolMethod } from 'react-icons/vsc';

import ExtensionIcon from '@/components/ExtensionIcon';
import FileIcon, { getTabTitle } from '@/components/FileIcon';
import { commandLabel, useCommands } from '@/lib/commands';
import { EXTENSION_PATH_PREFIX, useEditorActions, useEditorTabs } from '@/lib/editorTabs';
import { fuzzyMatch } from '@/lib/fuzzy';
import { readHeadings, revealHeading } from '@/lib/headings';
import { keybindingParts } from '@/lib/keybindings';
import { getSettings, previewTheme, updateSetting } from '@/lib/settings';
import { THEMES } from '@/lib/themes';
import { closePalette, openPalette, type PaletteMode } from '@/lib/workbench';
import { extensions, projects, routes } from '@/portfolio.config';

import styles from '@/styles/CommandPalette.module.css';

interface PaletteItem {
  id: string;
  label: string;
  // Group heading shown when nothing has been typed yet
  category: string;
  // Secondary text after the label, also searched when the label doesn't match
  description?: string;
  keybinding?: string;
  icon: React.ReactNode;
  keepOpen?: boolean;
  // `pin` is set when the item is opened with Ctrl/Cmd+Enter
  run: (options: { pin: boolean }) => void;
}

interface Result {
  item: PaletteItem;
  indices: number[];
}

const PREFIXES: Partial<Record<PaletteMode, string>> = {
  commands: '>',
  symbols: '@',
};

const RECENT_KEY = 'recentCommands';

const HEADING_ICONS = {
  1: <VscSymbolClass size={16} />,
  2: <VscSymbolMethod size={16} />,
  3: <VscSymbolField size={16} />,
};

const loadRecent = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

const rememberCommand = (id: string) => {
  try {
    const recent = [id, ...loadRecent().filter(other => other !== id)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  } catch {}
};

// Fuzzy-filters items by label. Descriptions are long enough that fuzzy
// matching them turns up noise, so they only match on an exact substring and
// rank below label matches. With no query, items keep their original order.
const search = (items: PaletteItem[], query: string): Result[] => {
  if (!query) return items.map(item => ({ item, indices: [] }));

  return items
    .flatMap(item => {
      const labelMatch = fuzzyMatch(query, item.label);
      if (labelMatch) return [{ item, ...labelMatch }];

      const inDescription = item.description?.toLowerCase().includes(query.toLowerCase());
      return inDescription ? [{ item, score: -1, indices: [] }] : [];
    })
    .sort((a, b) => b.score - a.score)
    .map(({ item, indices }) => ({ item, indices }));
};

const Highlight = ({ text, indices }: { text: string; indices: number[] }) => {
  if (indices.length === 0) return <>{text}</>;

  const matched = new Set(indices);
  return (
    <>
      {[...text].map((char, i) =>
        matched.has(i) ? (
          <mark key={i} className={styles.match}>
            {char}
          </mark>
        ) : (
          char
        )
      )}
    </>
  );
};

const modeFromQuery = (query: string, pickingTheme: boolean): PaletteMode => {
  if (pickingTheme) return 'themes';
  if (query.startsWith('>')) return 'commands';
  if (query.startsWith('@')) return 'symbols';
  return 'files';
};

interface CommandPaletteProps {
  initialMode: PaletteMode;
}

const CommandPalette = ({ initialMode }: CommandPaletteProps) => {
  const editor = useEditorActions();
  const commands = useCommands();
  const { tabs } = useEditorTabs();
  const [query, setQuery] = useState(PREFIXES[initialMode] ?? '');
  const [pickingTheme, setPickingTheme] = useState(initialMode === 'themes');
  const [selectedIndex, setSelectedIndex] = useState(() =>
    // The theme picker starts on the current theme
    initialMode === 'themes'
      ? Math.max(0, THEMES.findIndex(t => t.id === getSettings()['workbench.colorTheme']))
      : 0
  );
  const [currentTheme] = useState(() => getSettings()['workbench.colorTheme']);
  const [recent] = useState(loadRecent);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // The theme to restore when the theme picker is dismissed without choosing
  const savedThemeRef = useRef(getSettings()['workbench.colorTheme']);
  const returnFocusRef = useRef<Element | null>(null);

  const mode = modeFromQuery(query, pickingTheme);
  const searchText = (PREFIXES[mode] ? query.slice(1) : query).trim();

  const updateQuery = useCallback((value: string) => {
    setQuery(value);
    setSelectedIndex(0);
  }, []);

  const close = useCallback(() => {
    previewTheme(getSettings()['workbench.colorTheme']);
    closePalette();
  }, []);

  const fileItems = useMemo<PaletteItem[]>(() => {
    const openPaths = new Set(tabs.map(tab => tab.path));
    const fileRoutes = [...routes].sort(
      (a, b) => Number(openPaths.has(b.path)) - Number(openPaths.has(a.path))
    );
    return [
      ...fileRoutes.map(route => ({
        id: `file-${route.path}`,
        label: getTabTitle(route),
        category: openPaths.has(route.path) ? 'Open Editors' : 'Files',
        description: route.file ? 'portfolio' : 'Preferences',
        icon: <FileIcon route={route} size={16} />,
        run: ({ pin }: { pin: boolean }) => editor.open(route.path, { pin }),
      })),
      ...extensions.map(extension => ({
        id: `extension-${extension.id}`,
        label: extension.name,
        category: 'Extensions',
        description: `Extension · ${extension.publisher}`,
        icon: <ExtensionIcon extension={extension} size={18} />,
        run: ({ pin }: { pin: boolean }) =>
          editor.open(`${EXTENSION_PATH_PREFIX}${extension.id}`, { pin }),
      })),
      ...projects.map(project => ({
        id: `project-${project.slug}`,
        label: project.title,
        category: 'Projects',
        description: `Project · ${project.description}`,
        icon: <Image src={project.logo} alt="" width={16} height={16} />,
        run: () => window.open(project.link, '_blank', 'noopener,noreferrer'),
      })),
    ];
  }, [editor, tabs]);

  const commandItems = useMemo<PaletteItem[]>(() => {
    const items = commands
      .filter(command => command.id !== 'workbench.action.showCommands')
      .map(command => {
        const Icon = command.icon;
        return {
          id: command.id,
          label: commandLabel(command),
          category: command.category ?? 'General',
          keybinding: command.keybinding,
          icon: Icon ? <Icon size={16} /> : null,
          keepOpen: command.keepPaletteOpen,
          run: () => {
            rememberCommand(command.id);
            command.run();
          },
        };
      });

    // Recently used commands come first, like VS Code
    const recentItems = recent.flatMap(id => {
      const item = items.find(other => other.id === id);
      return item ? [{ ...item, id: `recent-${id}`, category: 'Recently Used' }] : [];
    });
    return [...recentItems, ...items];
  }, [commands, recent]);

  const themeItems = useMemo<PaletteItem[]>(
    () =>
      THEMES.map(theme => ({
        id: `theme-${theme.id}`,
        label: theme.name,
        category: theme.type === 'light' ? 'Light Themes' : 'Dark Themes',
        description: theme.id === currentTheme ? 'current' : theme.publisher,
        icon: (
          <span className={styles.themeSwatch} data-theme={theme.id} aria-hidden>
            <span />
          </span>
        ),
        run: () => {
          savedThemeRef.current = theme.id;
          updateSetting('workbench.colorTheme', theme.id);
        },
      })),
    [currentTheme]
  );

  const symbolItems = useMemo<PaletteItem[]>(() => {
    if (mode !== 'symbols') return [];
    return readHeadings().map((heading, i) => ({
      id: `symbol-${i}`,
      label: heading.text,
      category: 'Symbols',
      icon: HEADING_ICONS[heading.level],
      run: () => revealHeading(heading.element),
    }));
  }, [mode]);

  const items = { files: fileItems, commands: commandItems, themes: themeItems, symbols: symbolItems }[mode];
  const results = useMemo(() => {
    const found = search(items, searchText);
    // Searching shouldn't list a recently used command twice
    return searchText ? found.filter(r => !r.item.id.startsWith('recent-')) : found;
  }, [items, searchText]);
  const showCategories = !searchText && mode !== 'symbols';

  // Preview the highlighted theme as you move through the list
  useEffect(() => {
    if (mode !== 'themes') return;
    const theme = results[selectedIndex]?.item.id.replace('theme-', '');
    if (theme) previewTheme(theme);
  }, [mode, results, selectedIndex]);

  const runResult = (index: number, pin = false) => {
    const result = results[index];
    if (!result) return;

    if (!result.item.keepOpen) close();
    result.item.run({ pin });
    if (result.item.keepOpen) inputRef.current?.focus();
  };

  useEffect(() => {
    returnFocusRef.current = document.activeElement;
    inputRef.current?.focus();
    return () => {
      // Undo any theme preview that wasn't chosen
      previewTheme(getSettings()['workbench.colorTheme']);
      // Give focus back to whatever had it, unless something else took it
      const previous = returnFocusRef.current;
      if (previous instanceof HTMLElement && document.activeElement === document.body) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${selectedIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (pickingTheme && initialMode !== 'themes') {
        previewTheme(savedThemeRef.current);
        setPickingTheme(false);
        updateQuery('>');
      } else {
        close();
      }
      return;
    }

    // Ctrl+P and Ctrl+Shift+P switch modes instead of printing
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyP') {
      e.preventDefault();
      setPickingTheme(false);
      previewTheme(savedThemeRef.current);
      updateQuery(e.shiftKey ? '>' : '');
      return;
    }

    if (results.length === 0) return;

    const page = 8;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + page, results.length - 1));
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - page, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runResult(selectedIndex, e.ctrlKey || e.metaKey);
    }
  };

  const placeholder = {
    files: 'Search files by name (append > for commands, @ for symbols)',
    commands: 'Type the name of a command to run',
    symbols: 'Go to a heading on this page',
    themes: 'Select Color Theme (Up/Down Keys to Preview)',
  }[mode];

  const emptyMessage = {
    files: 'No matching results',
    commands: 'No matching commands',
    symbols: 'No symbols found in this page',
    themes: 'No matching themes',
  }[mode];

  return (
    <div className={styles.overlay} onPointerDown={close}>
      <div
        className={styles.container}
        onPointerDown={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <div className={styles.inputWrapper}>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => updateQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={styles.input}
            spellCheck={false}
            autoComplete="off"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-results"
            aria-activedescendant={results[selectedIndex] ? `palette-item-${selectedIndex}` : undefined}
          />
        </div>

        <div className={styles.results} ref={listRef} id="command-palette-results" role="listbox">
          {results.length === 0 ? (
            <div className={styles.noResults}>{emptyMessage}</div>
          ) : (
            results.map(({ item, indices }, index) => {
              const showCategory =
                showCategories &&
                (index === 0 || results[index - 1].item.category !== item.category);

              return (
                <div key={item.id}>
                  {showCategory && index > 0 && <div className={styles.separator} />}
                  <div
                    id={`palette-item-${index}`}
                    data-index={index}
                    role="option"
                    aria-selected={selectedIndex === index}
                    className={`${styles.item} ${selectedIndex === index ? styles.selected : ''}`}
                    onClick={e => runResult(index, e.ctrlKey || e.metaKey)}
                    onPointerMove={() => selectedIndex !== index && setSelectedIndex(index)}
                  >
                    <div className={styles.itemIcon}>{item.icon}</div>
                    <span className={styles.itemLabel}>
                      <Highlight text={item.label} indices={indices} />
                      {item.description && (
                        <span className={styles.itemDescription}>{item.description}</span>
                      )}
                    </span>
                    {showCategory && <span className={styles.category}>{item.category}</span>}
                    {item.keybinding && (
                      <span className={styles.shortcut}>
                        {keybindingParts(item.keybinding).map((key, i) => (
                          <kbd key={i} className={styles.key}>
                            {key}
                          </kbd>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className={styles.footer}>
          <span>
            <kbd className={styles.key}>↑</kbd>
            <kbd className={styles.key}>↓</kbd> navigate
          </span>
          <span>
            <kbd className={styles.key}>↵</kbd> select
          </span>
          {mode === 'files' && (
            <span className={styles.footerOptional}>
              <kbd className={styles.key}>Ctrl</kbd>
              <kbd className={styles.key}>↵</kbd> keep open
            </span>
          )}
          {mode === 'files' && (
            <button type="button" className={styles.footerLink} onClick={() => openPalette('commands')}>
              <kbd className={styles.key}>&gt;</kbd> commands
            </button>
          )}
          <span>
            <kbd className={styles.key}>esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
