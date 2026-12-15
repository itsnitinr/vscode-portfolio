import { VscCheck } from 'react-icons/vsc';

import type { ThemeInfo as Theme } from '@/lib/themes';

import styles from '@/styles/ThemeInfo.module.css';

interface ThemeInfoProps {
  theme: Theme;
  isActive: boolean;
  onSelect: (id: string) => void;
}

// Code lines drawn in the preview: widths in % and syntax token per segment
const PREVIEW_LINES: [string, number][][] = [
  [['keyword', 18], ['function', 30], ['text', 12]],
  [['property', 22], ['string', 40]],
  [['property', 16], ['number', 10]],
  [['comment', 55]],
  [['keyword', 14], ['tag', 24], ['text', 20]],
];

// A miniature workbench rendered in the theme's own colors. Themes are scoped
// by `data-theme`, so the preview needs no extra color data.
const ThemeInfo = ({ theme, isActive, onSelect }: ThemeInfoProps) => (
  <button
    type="button"
    className={`${styles.card} ${isActive ? styles.active : ''}`}
    onClick={() => onSelect(theme.id)}
    aria-pressed={isActive}
  >
    <div className={styles.preview} data-theme={theme.id} aria-hidden>
      <div className={styles.previewTitlebar}>
        <span />
        <span />
        <span />
      </div>
      <div className={styles.previewBody}>
        <div className={styles.previewActivity}>
          <i className={styles.previewActivityActive} />
          <i />
          <i />
        </div>
        <div className={styles.previewSidebar}>
          <i />
          <i className={styles.previewSidebarActive} />
          <i />
          <i />
        </div>
        <div className={styles.previewEditor}>
          <div className={styles.previewTabs}>
            <i className={styles.previewTabActive} />
            <i />
          </div>
          <div className={styles.previewCode}>
            {PREVIEW_LINES.map((line, i) => (
              <div key={i} className={styles.previewLine}>
                {line.map(([token, width], j) => (
                  <i
                    key={j}
                    style={{
                      width: `${width}%`,
                      background:
                        token === 'text'
                          ? 'var(--text-color)'
                          : `var(--syntax-${token})`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.previewStatusbar} />
    </div>

    <div className={styles.info}>
      <div className={styles.text}>
        <span className={styles.name}>{theme.name}</span>
        <span className={styles.publisher}>
          {theme.publisher} · {theme.type === 'light' ? 'Light' : 'Dark'}
        </span>
      </div>
      {isActive && (
        <span className={styles.check}>
          <VscCheck size={14} aria-hidden />
          <span className="visually-hidden">Active</span>
        </span>
      )}
    </div>
  </button>
);

export default ThemeInfo;
