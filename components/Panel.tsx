'use client';

import { useEffect, useRef } from 'react';
import {
  VscCheck,
  VscChevronDown,
  VscChevronUp,
  VscClearAll,
  VscClose,
} from 'react-icons/vsc';

import Sash from '@/components/Sash';
import Terminal from '@/components/Terminal';
import { formatKeybinding } from '@/lib/keybindings';
import { clearOutput, useOutput } from '@/lib/output';
import {
  PANEL_HEIGHT,
  getWorkbench,
  hidePanel,
  setPanelHeight,
  showPanel,
  togglePanelMaximized,
  useWorkbench,
  type PanelView,
} from '@/lib/workbench';

import styles from '@/styles/Panel.module.css';

const VIEWS: { id: PanelView; label: string; keybinding: string }[] = [
  { id: 'problems', label: 'Problems', keybinding: 'Ctrl+Shift+M' },
  { id: 'output', label: 'Output', keybinding: 'Ctrl+Shift+U' },
  { id: 'terminal', label: 'Terminal', keybinding: 'Ctrl+`' },
];

const Problems = () => (
  <div className={styles.problems}>
    <VscCheck size={16} className={styles.ok} aria-hidden />
    No problems have been detected in the workspace.
  </div>
);

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const Output = () => {
  const entries = useOutput();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [entries]);

  return (
    <div className={styles.output} ref={ref} role="log" aria-label="Output: Portfolio">
      {entries.map((entry, i) => (
        <div key={i}>
          <span className={styles.timestamp}>{timeFormat.format(entry.time)}</span>{' '}
          <span className={styles[entry.level]}>[{entry.level}]</span> {entry.message}
        </div>
      ))}
    </div>
  );
};

// The bottom panel. Its height is a CSS variable owned by the workbench
// store so it can be dragged without re-rendering the panel's contents.
const Panel = () => {
  const { panelView, panelMaximized } = useWorkbench();
  const startHeightRef = useRef<number>(PANEL_HEIGHT.default);

  return (
    <section
      className={`${styles.panel} ${panelMaximized ? styles.maximized : ''}`}
      aria-label="Panel"
    >
      <Sash
        orientation="horizontal"
        label="Resize panel"
        className={styles.sash}
        onResizeStart={() => {
          startHeightRef.current = getWorkbench().panelHeight;
        }}
        onResize={delta => setPanelHeight(startHeightRef.current - delta)}
        onStep={step => setPanelHeight(getWorkbench().panelHeight + step)}
        onReset={() => setPanelHeight(PANEL_HEIGHT.default)}
      />
      <div className={styles.header}>
        <div className={styles.tabs} role="tablist" aria-label="Panel views">
          {VIEWS.map(view => (
            <button
              key={view.id}
              type="button"
              role="tab"
              aria-selected={panelView === view.id}
              className={styles.tab}
              onClick={() => showPanel(view.id)}
              title={`${view.label} (${formatKeybinding(view.keybinding)})`}
            >
              {view.label}
              {view.id === 'problems' && <span className={styles.badge}>0</span>}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          {panelView === 'output' && (
            <button
              type="button"
              className={styles.action}
              onClick={clearOutput}
              aria-label="Clear Output"
              title="Clear Output"
            >
              <VscClearAll size={16} />
            </button>
          )}
          {panelView === 'terminal' && (
            <button
              type="button"
              className={styles.action}
              onClick={() =>
                window.dispatchEvent(new CustomEvent('terminal:run', { detail: 'clear' }))
              }
              aria-label="Clear Terminal"
              title="Clear Terminal"
            >
              <VscClearAll size={16} />
            </button>
          )}
          <button
            type="button"
            className={styles.action}
            onClick={togglePanelMaximized}
            aria-label={panelMaximized ? 'Restore Panel Size' : 'Maximize Panel Size'}
            title={panelMaximized ? 'Restore Panel Size' : 'Maximize Panel Size'}
          >
            {panelMaximized ? <VscChevronDown size={16} /> : <VscChevronUp size={16} />}
          </button>
          <button
            type="button"
            className={styles.action}
            onClick={hidePanel}
            aria-label="Hide Panel"
            title={`Hide Panel (${formatKeybinding('Ctrl+J')})`}
          >
            <VscClose size={16} />
          </button>
        </div>
      </div>
      <div className={styles.body} role="tabpanel">
        {panelView === 'problems' && <Problems />}
        {panelView === 'output' && <Output />}
        {/* The terminal stays mounted so its scrollback survives tab switches */}
        <div className={styles.terminalHost} hidden={panelView !== 'terminal'}>
          <Terminal />
        </div>
      </div>
    </section>
  );
};

export default Panel;
