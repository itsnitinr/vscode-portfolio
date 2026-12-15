'use client';

import { useId, useState } from 'react';
import { VscDiscard, VscJson, VscSettings } from 'react-icons/vsc';

import ThemeInfo from '@/components/ThemeInfo';
import {
  DEFAULT_SETTINGS,
  FONT_SIZE_RANGE,
  resetSetting,
  updateSetting,
  useSettings,
  type SettingKey,
  type Settings,
} from '@/lib/settings';
import { THEMES } from '@/lib/themes';

import styles from '@/styles/SettingsPage.module.css';

interface EnumOption {
  value: string;
  description: string;
}

interface SettingDefinition {
  key: SettingKey;
  section: string;
  title: string;
  description: string;
  options?: EnumOption[];
}

// Rendered in this order and grouped by section in the table of contents
const DEFINITIONS: SettingDefinition[] = [
  {
    key: 'workbench.colorTheme',
    section: 'Appearance',
    title: 'Color Theme',
    description: 'Specifies the color theme used in the workbench.',
  },
  {
    key: 'workbench.reduceMotion',
    section: 'Appearance',
    title: 'Reduce Motion',
    description: 'Controls whether the workbench should render with fewer animations.',
    options: [
      { value: 'auto', description: 'Render with reduced motion based on OS configuration.' },
      { value: 'on', description: 'Always render with reduced motion.' },
      { value: 'off', description: 'Do not render with reduced motion.' },
    ],
  },
  {
    key: 'workbench.statusBar.visible',
    section: 'Appearance',
    title: 'Status Bar: Visible',
    description: 'Controls the visibility of the status bar at the bottom of the workbench.',
  },
  {
    key: 'editor.fontSize',
    section: 'Editor',
    title: 'Font Size',
    description: `Controls the font size in pixels of the page content (${FONT_SIZE_RANGE.min}–${FONT_SIZE_RANGE.max}).`,
  },
  {
    key: 'editor.minimap.enabled',
    section: 'Editor',
    title: 'Minimap: Enabled',
    description: 'Controls whether the minimap is shown.',
  },
  {
    key: 'editor.smoothScrolling',
    section: 'Editor',
    title: 'Smooth Scrolling',
    description: 'Controls whether the editor will scroll using an animation.',
  },
  {
    key: 'breadcrumbs.enabled',
    section: 'Editor',
    title: 'Breadcrumbs: Enabled',
    description: 'Enable/disable navigation breadcrumbs.',
  },
  {
    key: 'terminal.integrated.cursorStyle',
    section: 'Terminal',
    title: 'Cursor Style',
    description: 'Controls the style of the terminal cursor.',
    options: [
      { value: 'block', description: 'A filled block.' },
      { value: 'line', description: 'A thin vertical line.' },
      { value: 'underline', description: 'A line under the character.' },
    ],
  },
];

const SECTIONS = [...new Set(DEFINITIONS.map(d => d.section))];

const sectionId = (section: string) => `settings-${section.toLowerCase()}`;

// "editor.minimap.enabled" -> "Editor › Minimap:" prefix shown in VS Code
const categoryLabel = (key: SettingKey) => {
  const [group] = key.split('.');
  return group[0].toUpperCase() + group.slice(1);
};

interface SettingRowProps {
  definition: SettingDefinition;
  value: Settings[SettingKey];
}

const SettingRow = ({ definition, value }: SettingRowProps) => {
  const { key, title, description, options } = definition;
  const id = useId();
  const isModified = value !== DEFAULT_SETTINGS[key];

  let control: React.ReactNode;
  if (key === 'workbench.colorTheme') {
    control = (
      <>
        <select
          id={id}
          className={styles.select}
          value={value as string}
          onChange={e => updateSetting(key, e.target.value)}
        >
          {THEMES.map(theme => (
            <option key={theme.id} value={theme.id}>
              {theme.name}
            </option>
          ))}
        </select>
        <div className={styles.themesGrid}>
          {THEMES.map(theme => (
            <ThemeInfo
              key={theme.id}
              theme={theme}
              isActive={value === theme.id}
              onSelect={themeId => updateSetting(key, themeId)}
            />
          ))}
        </div>
      </>
    );
  } else if (options) {
    control = (
      <>
        <select
          id={id}
          className={styles.select}
          value={value as string}
          onChange={e => updateSetting(key, e.target.value as never)}
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.value}
            </option>
          ))}
        </select>
        <p className={styles.optionDescription}>
          {options.find(option => option.value === value)?.description}
        </p>
      </>
    );
  } else if (typeof value === 'boolean') {
    control = (
      <label className={styles.checkboxLabel}>
        <input
          id={id}
          type="checkbox"
          className={styles.checkbox}
          checked={value}
          onChange={e => updateSetting(key, e.target.checked as never)}
        />
        {description}
      </label>
    );
  } else {
    control = (
      <input
        id={id}
        type="number"
        className={styles.number}
        min={FONT_SIZE_RANGE.min}
        max={FONT_SIZE_RANGE.max}
        value={value as number}
        onChange={e => updateSetting(key, Number(e.target.value) as never)}
      />
    );
  }

  return (
    <div
      className={`${styles.setting} ${isModified ? styles.modified : ''}`}
      data-setting={key}
    >
      <div className={styles.settingHeader}>
        <label htmlFor={id} className={styles.settingTitle}>
          <span className={styles.settingCategory}>{categoryLabel(key)}: </span>
          {title}
        </label>
        {isModified && (
          <>
            <span className={styles.modifiedLabel}>Modified</span>
            <button
              type="button"
              className={styles.reset}
              onClick={() => resetSetting(key)}
              title="Reset Setting"
              aria-label={`Reset ${title}`}
            >
              <VscDiscard size={14} />
            </button>
          </>
        )}
      </div>
      {typeof value !== 'boolean' && (
        <p className={styles.settingDescription}>{description}</p>
      )}
      <div className={styles.control}>{control}</div>
    </div>
  );
};

// Read-only settings.json view of every changed setting, syntax highlighted
const SettingsJson = ({ settings }: { settings: Settings }) => {
  const changed = (Object.keys(settings) as SettingKey[]).filter(
    key => settings[key] !== DEFAULT_SETTINGS[key]
  );

  return (
    <pre className={styles.json} aria-label="settings.json">
      <code>
        <span className={styles.punctuation}>{'{'}</span>
        {changed.length === 0 && (
          <>
            {'\n  '}
            <span className={styles.comment}>
              {'// No settings changed yet. Pick a theme to see one here.'}
            </span>
          </>
        )}
        {changed.map((key, i) => {
          const value = settings[key];
          return (
            <span key={key}>
              {'\n  '}
              <span className={styles.jsonKey}>&quot;{key}&quot;</span>
              <span className={styles.punctuation}>: </span>
              <span
                className={
                  typeof value === 'string' ? styles.jsonString : styles.jsonValue
                }
              >
                {JSON.stringify(value)}
              </span>
              {i < changed.length - 1 && <span className={styles.punctuation}>,</span>}
            </span>
          );
        })}
        {'\n'}
        <span className={styles.punctuation}>{'}'}</span>
      </code>
    </pre>
  );
};

const SettingsPage = () => {
  const settings = useSettings();
  const [query, setQuery] = useState('');
  const [showJson, setShowJson] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const visible = DEFINITIONS.filter(({ key, title, description, section }) =>
    [key, title, description, section].some(text =>
      text.toLowerCase().includes(normalizedQuery)
    )
  );
  const modifiedCount = (Object.keys(settings) as SettingKey[]).filter(
    key => settings[key] !== DEFAULT_SETTINGS[key]
  ).length;

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <VscSettings className={styles.searchIcon} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search settings"
            aria-label="Search settings"
            className={styles.search}
            spellCheck={false}
          />
          <span className={styles.resultCount}>
            {normalizedQuery
              ? `${visible.length} Setting${visible.length === 1 ? '' : 's'} Found`
              : modifiedCount > 0
                ? `${modifiedCount} Modified`
                : ''}
          </span>
        </div>
        <div className={styles.scopeBar}>
          <span className={styles.scope} aria-current="true">
            User
          </span>
          <button
            type="button"
            className={styles.jsonToggle}
            onClick={() => setShowJson(!showJson)}
            aria-pressed={showJson}
            title={showJson ? 'Open Settings (UI)' : 'Open Settings (JSON)'}
          >
            <VscJson size={16} aria-hidden />
            <span>{showJson ? 'Settings UI' : 'settings.json'}</span>
          </button>
        </div>
      </div>

      {showJson ? (
        <SettingsJson settings={settings} />
      ) : (
        <div className={styles.body}>
          <nav className={styles.toc} aria-label="Settings sections">
            {SECTIONS.map(section => (
              <a
                key={section}
                href={`#${sectionId(section)}`}
                className={styles.tocItem}
                onClick={e => {
                  e.preventDefault();
                  document
                    .getElementById(sectionId(section))
                    ?.scrollIntoView({ block: 'start' });
                }}
              >
                {section}
              </a>
            ))}
          </nav>

          <div className={styles.list}>
            {visible.length === 0 && (
              <p className={styles.empty}>No settings found.</p>
            )}
            {SECTIONS.map(section => {
              const sectionSettings = visible.filter(d => d.section === section);
              if (sectionSettings.length === 0) return null;
              return (
                <section key={section} id={sectionId(section)}>
                  <h2 className={styles.sectionTitle}>{section}</h2>
                  {sectionSettings.map(definition => (
                    <SettingRow
                      key={definition.key}
                      definition={definition}
                      value={settings[definition.key]}
                    />
                  ))}
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
