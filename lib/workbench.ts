import { useSyncExternalStore } from 'react';

import { LAYOUT_STORAGE_KEY } from '@/lib/settingsSchema';
import { completeStep } from '@/lib/walkthrough';

// Workbench layout: which side bar view and panel are showing, and how big
// they are. Shared by the activity bar, title bar, menus, command palette and
// keyboard shortcuts. Sizes and visibility persist across visits; sizes are
// also applied before first paint by the boot script.

export type SideView = 'explorer' | 'search' | 'extensions';
export type PanelView = 'problems' | 'output' | 'terminal';
export type PaletteMode = 'files' | 'commands' | 'themes' | 'symbols';

export interface WorkbenchState {
  sideView: SideView;
  sidebarVisible: boolean;
  panelView: PanelView;
  panelVisible: boolean;
  panelMaximized: boolean;
  zenMode: boolean;
  sidebarWidth: number;
  panelHeight: number;
  // Set when a view should take keyboard focus, e.g. after Ctrl+Shift+F
  focusRequest: number;
  palette: PaletteMode | null;
}

export const SIDEBAR_WIDTH = { min: 170, max: 600, default: 260 } as const;
export const PANEL_HEIGHT = { min: 120, default: 260 } as const;

const DEFAULT_STATE: WorkbenchState = {
  sideView: 'explorer',
  sidebarVisible: true,
  panelView: 'terminal',
  panelVisible: false,
  panelMaximized: false,
  zenMode: false,
  sidebarWidth: SIDEBAR_WIDTH.default,
  panelHeight: PANEL_HEIGHT.default,
  focusRequest: 0,
  palette: null,
};

const PERSISTED_KEYS = ['sideView', 'sidebarVisible', 'sidebarWidth', 'panelHeight'] as const;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const load = (): WorkbenchState => {
  const state = { ...DEFAULT_STATE };
  try {
    const saved = JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY) ?? 'null');
    if (saved && typeof saved === 'object') {
      if (['explorer', 'search', 'extensions'].includes(saved.sideView)) {
        state.sideView = saved.sideView;
      }
      if (typeof saved.sidebarVisible === 'boolean') {
        state.sidebarVisible = saved.sidebarVisible;
      }
      if (typeof saved.sidebarWidth === 'number') {
        state.sidebarWidth = clamp(saved.sidebarWidth, SIDEBAR_WIDTH.min, SIDEBAR_WIDTH.max);
      }
      if (typeof saved.panelHeight === 'number') {
        state.panelHeight = Math.max(PANEL_HEIGHT.min, saved.panelHeight);
      }
    }
  } catch {
    // Fall back to the default layout
  }

  // Small screens start with the side bar closed, since it overlays the page
  if (window.matchMedia('(max-width: 768px)').matches) {
    state.sidebarVisible = false;
  }
  return state;
};

let state: WorkbenchState | null = null;
const listeners = new Set<() => void>();

const getSnapshot = () => (state ??= load());
const getServerSnapshot = () => DEFAULT_STATE;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const save = (next: WorkbenchState) => {
  try {
    const persisted = Object.fromEntries(PERSISTED_KEYS.map(key => [key, next[key]]));
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // Layout still works for this visit
  }
};

let saveTimer: ReturnType<typeof setTimeout> | undefined;

const update = (patch: Partial<WorkbenchState>) => {
  const next = { ...getSnapshot(), ...patch };
  state = next;

  const root = document.documentElement;
  root.style.setProperty('--sidebar-width', `${next.sidebarWidth}px`);
  root.style.setProperty('--panel-height', `${next.panelHeight}px`);

  // Resizing fires many updates; write to storage once it settles
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => save(next), 150);
  listeners.forEach(listener => listener());
};

export const useWorkbench = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export const getWorkbench = getSnapshot;

// Activity bar behaviour: selecting the visible view collapses the side bar
export const toggleSideView = (view: SideView) => {
  const { sideView, sidebarVisible } = getSnapshot();
  if (view === 'search') completeStep('search');
  update({
    sideView: view,
    sidebarVisible: !(sidebarVisible && sideView === view),
    zenMode: false,
  });
};

export const showSideView = (view: SideView, { focus = false } = {}) => {
  if (view === 'search') completeStep('search');
  update({
    sideView: view,
    sidebarVisible: true,
    zenMode: false,
    focusRequest: focus ? getSnapshot().focusRequest + 1 : getSnapshot().focusRequest,
  });
};

export const toggleSidebar = () =>
  update({ sidebarVisible: !getSnapshot().sidebarVisible, zenMode: false });

export const hideSidebar = () => update({ sidebarVisible: false });

export const togglePanel = (view?: PanelView) => {
  const { panelVisible, panelView } = getSnapshot();
  // Asking for a different view of an open panel switches to it
  if (view && panelVisible && view !== panelView) {
    update({ panelView: view });
    return;
  }
  update({
    panelVisible: !panelVisible,
    panelView: view ?? panelView,
    panelMaximized: panelVisible ? false : getSnapshot().panelMaximized,
    zenMode: false,
  });
};

export const showPanel = (view: PanelView) =>
  update({ panelVisible: true, panelView: view, zenMode: false });

export const hidePanel = () => update({ panelVisible: false, panelMaximized: false });

export const togglePanelMaximized = () =>
  update({ panelMaximized: !getSnapshot().panelMaximized, panelVisible: true });

export const toggleZenMode = () => update({ zenMode: !getSnapshot().zenMode });

export const setSidebarWidth = (width: number) =>
  update({ sidebarWidth: clamp(Math.round(width), SIDEBAR_WIDTH.min, SIDEBAR_WIDTH.max) });

export const setPanelHeight = (height: number) =>
  update({
    panelHeight: Math.max(PANEL_HEIGHT.min, Math.round(height)),
    panelMaximized: false,
  });

export const resetLayout = () =>
  update({
    sidebarWidth: SIDEBAR_WIDTH.default,
    panelHeight: PANEL_HEIGHT.default,
    sidebarVisible: true,
    panelMaximized: false,
    zenMode: false,
  });

export const openPalette = (mode: PaletteMode = 'commands') => {
  if (mode === 'commands') completeStep('palette');
  update({ palette: mode });
};

export const closePalette = () => update({ palette: null });
