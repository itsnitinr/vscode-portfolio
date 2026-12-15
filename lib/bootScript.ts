import { THEME_IDS } from '@/lib/themes';
import {
  DEFAULT_SETTINGS,
  FONT_SIZE_RANGE,
  LAYOUT_STORAGE_KEY,
  LEGACY_THEME_KEY,
  SETTINGS_STORAGE_KEY,
} from '@/lib/settingsSchema';

// Runs inline in <head> before first paint. Kept dependency-free and written
// as a string so it can't be affected by bundling.
export const bootScript = `(function () {
  try {
    var root = document.documentElement;
    var saved = JSON.parse(localStorage.getItem('${SETTINGS_STORAGE_KEY}') || 'null') || {};
    var theme = saved['workbench.colorTheme'] || localStorage.getItem('${LEGACY_THEME_KEY}');
    var themes = ${JSON.stringify(THEME_IDS)};
    if (themes.indexOf(theme) !== -1) root.dataset.theme = theme;
    if (saved['workbench.reduceMotion']) root.dataset.reduceMotion = saved['workbench.reduceMotion'];
    var fontSize = saved['editor.fontSize'];
    if (typeof fontSize === 'number' && fontSize >= ${FONT_SIZE_RANGE.min} && fontSize <= ${FONT_SIZE_RANGE.max}) {
      root.style.setProperty('--editor-font-size', fontSize + 'px');
      root.style.setProperty('--editor-zoom', String(fontSize / ${DEFAULT_SETTINGS['editor.fontSize']}));
    }
    var layout = JSON.parse(localStorage.getItem('${LAYOUT_STORAGE_KEY}') || 'null') || {};
    if (typeof layout.sidebarWidth === 'number') root.style.setProperty('--sidebar-width', layout.sidebarWidth + 'px');
    if (typeof layout.panelHeight === 'number') root.style.setProperty('--panel-height', layout.panelHeight + 'px');
  } catch (e) {}
})();`;
