'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { useEditorActions } from '@/lib/editorTabs';
import { getSettings, updateSetting, useSetting } from '@/lib/settings';
import { THEMES, getTheme } from '@/lib/themes';
import { completeStep } from '@/lib/walkthrough';
import { hidePanel } from '@/lib/workbench';
import {
  experience,
  fileRoutes,
  profile,
  projects,
  routes,
  skills,
  socials,
} from '@/portfolio.config';

import styles from '@/styles/Terminal.module.css';

type Tone = 'accent' | 'muted' | 'error' | 'success' | 'keyword' | 'string' | 'property' | 'function';
type Segment = string | { text: string; tone?: Tone; href?: string };
type Line = Segment[];

const PROMPT_USER = 'visitor@portfolio';
const HISTORY_KEY = 'terminalHistory';
const loadedAt = Date.now();

const t = (text: string, tone: Tone): Segment => ({ text, tone });

const COMMANDS: Record<string, string> = {
  help: 'Show this help message',
  about: 'A little about me',
  neofetch: 'System information, portfolio edition',
  skills: 'Technical skills',
  experience: 'Where I have worked',
  projects: 'Featured projects',
  contact: 'Ways to reach me',
  ls: 'List files',
  cat: 'Print a file, e.g. cat about.html',
  open: 'Open a page, e.g. open projects.js',
  theme: 'Change the color theme, e.g. theme dracula',
  themes: 'List available themes',
  history: 'Show command history',
  clear: 'Clear the terminal (Ctrl+L)',
  echo: 'Print text',
  date: 'Show the current date',
  whoami: 'Who are you?',
  pwd: 'Print working directory',
  exit: 'Close the terminal',
};

const fileNames = fileRoutes.map(route => route.file.name);

// Pages can be opened by file name ("about.html"), label ("about") or path
const findRoute = (name: string) => {
  const needle = name.toLowerCase().replace(/^\.?\//, '');
  return routes.find(
    route =>
      route.file?.name.toLowerCase() === needle ||
      route.label.toLowerCase() === needle ||
      route.path === `/${needle}`
  );
};

const formatUptime = () => {
  const seconds = Math.floor((Date.now() - loadedAt) / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes > 0 ? `${minutes} min${minutes === 1 ? '' : 's'}, ${seconds % 60} secs` : `${seconds} secs`;
};

const LOGO = [
  '      ▄▄▄▄▄▄▄▄▄▄   ',
  '    ▄█▀       ▀█▄  ',
  '   ██   ▄▀▀▀▄   ██ ',
  '   ██  ▐     ▌  ██ ',
  '   ██   ▀▄▄▄▀   ██ ',
  '    ▀█▄       ▄█▀  ',
  '      ▀▀▀▀▀▀▀▀▀▀   ',
];

const neofetch = (): Line[] => {
  const theme = getTheme(getSettings()['workbench.colorTheme']);
  const info: Line[] = [
    [t(PROMPT_USER, 'accent')],
    [t('-'.repeat(PROMPT_USER.length), 'muted')],
    [t('Name', 'accent'), `: ${profile.name}`],
    [t('Role', 'accent'), `: ${profile.role}`],
    [t('Work', 'accent'), `: ${profile.currentPosition}`],
    [t('Location', 'accent'), `: ${profile.location}`],
    [t('Uptime', 'accent'), `: ${formatUptime()}`],
    [t('Shell', 'accent'), ': portfolio-sh 2.0'],
    [t('Theme', 'accent'), `: ${theme?.name ?? 'Custom'}`],
    [t('Skills', 'accent'), `: ${Object.values(skills).flat().length} installed`],
  ];
  return Array.from({ length: Math.max(LOGO.length, info.length) }, (_, i) => [
    t((LOGO[i] ?? ' '.repeat(LOGO[0].length)) + '  ', 'accent'),
    ...(info[i] ?? []),
  ]);
};

const help = (): Line[] => [
  ['Available commands:'],
  ...Object.entries(COMMANDS).map(([name, description]) => [
    '  ',
    t(name.padEnd(12), 'function'),
    t(description, 'muted'),
  ]),
  [],
  [t('Tip: press Tab to autocomplete, ↑/↓ for history.', 'muted')],
];

const cat = (name?: string): Line[] => {
  const route = name && findRoute(name);
  if (!route) {
    return [[t(`cat: ${name ?? ''}: No such file. Try one of: ${fileNames.join(', ')}`, 'error')]];
  }
  switch (route.label) {
    case 'About':
      return profile.bio.map(paragraph => [paragraph]);
    case 'Projects':
      return projects.map(p => [t(p.title, 'function'), ` – ${p.description}`]);
    case 'Contact':
      return [[t('.socials', 'keyword'), ' {'], ...socials.map(s => [`  ${s.id}: `, t(s.handle, 'string'), ';']), ['}']];
    case 'Home':
      return [[profile.name], [t(profile.role, 'accent')], [profile.intro]];
    default:
      return [[t(`${route.file?.name} is fetched live. Use "open ${route.file?.name}" to view it.`, 'muted')]];
  }
};

// Completes the command, or the file name argument of a file command
const complete = (input: string): { value: string; options: string[] } => {
  const [command, ...rest] = input.split(' ');
  if (rest.length === 0) {
    const options = Object.keys(COMMANDS).filter(name => name.startsWith(command));
    return { value: options.length === 1 ? `${options[0]} ` : input, options };
  }

  const argument = rest.join(' ');
  const candidates =
    command === 'theme' ? THEMES.map(theme => theme.id) : ['cat', 'open', 'cd', 'code'].includes(command) ? fileNames : [];
  const options = candidates.filter(name => name.startsWith(argument));
  return { value: options.length === 1 ? `${command} ${options[0]}` : input, options };
};

const welcome = (): Line[] => [
  [t(`Welcome to ${profile.name.split(' ')[0]}'s portfolio terminal.`, 'accent')],
  [t('Type "help" to see what you can do, or "neofetch" for a summary.', 'muted')],
  [],
];

const loadHistory = (): string[] => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(item => typeof item === 'string') : [];
  } catch {
    return [];
  }
};

const Terminal = () => {
  const editor = useEditorActions();
  const cursorStyle = useSetting('terminal.integrated.cursorStyle');
  const [lines, setLines] = useState<Line[]>(welcome);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>(loadHistory);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const execute = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      const promptLine: Line = [t(`${PROMPT_USER}:~$ `, 'success'), trimmed];
      const [command = '', ...args] = trimmed.split(/\s+/);
      const name = command.toLowerCase();
      let output: Line[] = [];

      if (trimmed) {
        completeStep('terminal');
        setHistory(current => {
          const next = [...current.filter(item => item !== trimmed), trimmed].slice(-50);
          try {
            sessionStorage.setItem(HISTORY_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });
      }

      switch (name) {
        case '':
          break;
        case 'clear':
          setLines([]);
          return;
        case 'exit':
          hidePanel();
          return;
        case 'help':
          output = help();
          break;
        case 'neofetch':
          output = neofetch();
          break;
        case 'about':
          output = [
            [t(`Hi, I'm ${profile.name.split(' ')[0]}!`, 'accent')],
            [t(`${profile.role} · ${profile.location}`, 'muted')],
            [],
            ...profile.bio.map(paragraph => [paragraph]),
          ];
          break;
        case 'skills': {
          const width = Math.max(...Object.keys(skills).map(c => c.length)) + 2;
          output = Object.entries(skills).map(([category, items]) => [
            t(`${category}:`.padEnd(width), 'property'),
            items.join(', '),
          ]);
          break;
        }
        case 'experience':
          output = experience.flatMap(item => [
            [t(item.role, 'function'), item.company ? ` @ ${item.company}` : '', t(` (${item.period})`, 'muted')],
            ...(item.highlights ?? []).map(highlight => [t('  • ', 'muted'), highlight]),
            ...(item.description ? [[t(`  ${item.description}`, 'muted')]] : []),
          ]);
          break;
        case 'projects':
          output = [
            ...projects.map((p, i) => [
              t(`${i + 1}. `, 'muted'),
              { text: p.title, tone: 'function' as Tone, href: p.link },
              ` – ${p.description}`,
            ]),
            [],
            [t('Run "open projects.js" for more.', 'muted')],
          ];
          break;
        case 'contact': {
          const width = Math.max(...socials.map(s => s.id.length)) + 2;
          output = socials.map(s => [
            t(`${s.id}:`.padEnd(width), 'property'),
            { text: s.handle, tone: 'string', href: s.href },
          ]);
          break;
        }
        case 'ls':
          output = [fileNames.flatMap(file => [t(file, 'function'), '  '])];
          break;
        case 'cat':
          output = cat(args[0]);
          break;
        case 'open':
        case 'cd':
        case 'code': {
          const route = args[0] && findRoute(args[0]);
          if (route) {
            editor.open(route.path, { pin: true });
            output = [[t(`Opening ${route.file?.name ?? route.label}…`, 'muted')]];
          } else {
            output = [[t(`${name}: ${args[0] ?? ''}: No such file. Try "ls".`, 'error')]];
          }
          break;
        }
        case 'themes': {
          const current = getSettings()['workbench.colorTheme'];
          output = [
            ...THEMES.map(theme => [
              theme.id === current ? t('● ', 'success') : '  ',
              t(theme.id.padEnd(18), 'function'),
              t(theme.name, 'muted'),
            ]),
            [],
            [t('Use "theme <name>" to switch.', 'muted')],
          ];
          break;
        }
        case 'theme':
          if (args[0] && THEMES.some(theme => theme.id === args[0])) {
            updateSetting('workbench.colorTheme', args[0]);
            output = [[t(`Theme changed to ${getTheme(args[0])?.name}.`, 'success')]];
          } else {
            output = [[t(args[0] ? `Unknown theme: ${args[0]}. Type "themes" for options.` : 'Usage: theme <name>. Type "themes" for options.', 'error')]];
          }
          break;
        case 'history':
          output = history.map((item, i) => [t(String(i + 1).padStart(4) + '  ', 'muted'), item]);
          break;
        case 'echo':
          output = [[args.join(' ')]];
          break;
        case 'date':
          output = [[new Date().toString()]];
          break;
        case 'whoami':
          output = [['visitor — curious, clearly. Welcome!']];
          break;
        case 'pwd':
          output = [['/home/visitor/portfolio']];
          break;
        case 'sudo':
          output = [[t('visitor is not in the sudoers file. This incident will be reported. 😉', 'error')]];
          break;
        case 'rm':
          output = [[t('Nice try. The portfolio is read-only.', 'error')]];
          break;
        case 'vim':
        case 'nano':
        case 'emacs':
          output = [[t(`${name}? You're already in the best editor.`, 'muted')]];
          break;
        default:
          output = [[t(`${command}: command not found. Type "help" for available commands.`, 'error')]];
      }

      setLines(current => [...current, promptLine, ...output]);
    },
    [editor, history]
  );

  // Other parts of the workbench (menus, palette) can run commands here
  useEffect(() => {
    const onRun = (e: Event) => execute((e as CustomEvent<string>).detail);
    window.addEventListener('terminal:run', onRun);
    return () => window.removeEventListener('terminal:run', onRun);
  }, [execute]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (history.length === 0) return;
      const next =
        e.key === 'ArrowUp'
          ? Math.min(historyIndex + 1, history.length - 1)
          : Math.max(historyIndex - 1, -1);
      setHistoryIndex(next);
      setInput(next === -1 ? '' : history[history.length - 1 - next]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const { value, options } = complete(input);
      setInput(value);
      if (options.length > 1) {
        setLines(current => [
          ...current,
          [t(`${PROMPT_USER}:~$ `, 'success'), input],
          [options.join('  ')],
        ]);
      }
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key === 'c') {
      // Ctrl+C with a selection should still copy
      if (window.getSelection()?.toString()) return;
      e.preventDefault();
      setLines(current => [...current, [t(`${PROMPT_USER}:~$ `, 'success'), input, t('^C', 'muted')]]);
      setInput('');
    }
  };

  return (
    <div
      className={styles.terminal}
      ref={bodyRef}
      onClick={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus();
      }}
    >
      {lines.map((line, i) => (
        <div key={i} className={styles.line}>
          {line.length === 0
            ? ' '
            : line.map((segment, j) =>
                typeof segment === 'string' ? (
                  segment
                ) : segment.href ? (
                  <a
                    key={j}
                    href={segment.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.link} ${segment.tone ? styles[segment.tone] : ''}`}
                  >
                    {segment.text}
                  </a>
                ) : (
                  <span key={j} className={segment.tone ? styles[segment.tone] : undefined}>
                    {segment.text}
                  </span>
                )
              )}
        </div>
      ))}
      <form
        className={styles.inputLine}
        onSubmit={e => {
          e.preventDefault();
          execute(input);
          setInput('');
          setHistoryIndex(-1);
        }}
      >
        <span className={styles.success}>{PROMPT_USER}:~$&nbsp;</span>
        <span className={styles.inputWrapper} data-cursor={cursorStyle}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className={styles.input}
            aria-label="Terminal input"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
        </span>
      </form>
    </div>
  );
};

export default Terminal;
