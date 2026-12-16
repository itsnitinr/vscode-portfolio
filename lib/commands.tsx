'use client';

import { useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { IconType } from 'react-icons';
import {
  VscArrowLeft,
  VscArrowRight,
  VscBug,
  VscClearAll,
  VscClose,
  VscCloseAll,
  VscCopy,
  VscDebugStart,
  VscExtensions,
  VscFiles,
  VscGithubInverted,
  VscGoToFile,
  VscInfo,
  VscIssues,
  VscLayoutPanel,
  VscLayoutSidebarLeft,
  VscLink,
  VscListFlat,
  VscMap,
  VscOutput,
  VscRefresh,
  VscReply,
  VscScreenFull,
  VscSearch,
  VscSettingsGear,
  VscSymbolColor,
  VscSymbolMethod,
  VscTerminal,
  VscWand,
  VscWarning,
  VscZoomIn,
} from 'react-icons/vsc';

import { useEditorActions } from '@/lib/editorTabs';
import { notify } from '@/lib/notifications';
import { updateSetting, useSettings } from '@/lib/settings';
import {
  openPalette,
  resetLayout,
  showPanel,
  showSideView,
  toggleZenMode,
  togglePanel,
  togglePanelMaximized,
  toggleSidebar,
  useWorkbench,
} from '@/lib/workbench';
import { profile, routes, socials, getSocial } from '@/portfolio.config';

export interface Command {
  id: string;
  title: string;
  // Prefix shown in the palette, e.g. "View" in "View: Toggle Terminal"
  category?: string;
  keybinding?: string;
  icon?: IconType;
  // Toggles show a check mark in menus
  checked?: boolean;
  // Commands that open another picker keep the palette open
  keepPaletteOpen?: boolean;
  run: () => void;
}

export const copyToClipboard = async (text: string, message: string) => {
  try {
    await navigator.clipboard.writeText(text);
    notify(message, { severity: 'success', timeout: 3000 });
  } catch {
    notify('Copying to the clipboard isn’t allowed in this browser.', {
      severity: 'warning',
      timeout: 4000,
    });
  }
};

const toggleFullScreen = () => {
  if (document.fullscreenElement) {
    document.exitFullscreen?.();
  } else {
    document.documentElement.requestFullscreen?.().catch(() => {
      notify('Full screen isn’t available here.', { severity: 'warning', timeout: 3000 });
    });
  }
};

// Every action in the workbench, shared by the command palette, the menu bar
// and keyboard shortcuts so they stay consistent
export const useCommands = (): Command[] => {
  const router = useRouter();
  const pathname = usePathname();
  const editor = useEditorActions();
  const settings = useSettings();
  const workbench = useWorkbench();

  return useMemo<Command[]>(() => {
    const email = getSocial('email');

    const navigation: Command[] = routes.map(route => ({
      id: `go.${route.label.toLowerCase()}`,
      title: `Go to ${route.label}`,
      category: 'Go',
      keybinding: route.shortcut ? `G ${route.shortcut.toUpperCase()}` : undefined,
      icon: route.icon,
      run: () => editor.open(route.path),
    }));

    const contact: Command[] = socials
      .filter(social => social.id !== 'email')
      .map(social => ({
        id: `contact.${social.id}`,
        title: `Open ${social.id[0].toUpperCase()}${social.id.slice(1)} Profile`,
        category: 'Contact',
        icon: VscLink,
        run: () => window.open(social.href, '_blank', 'noopener,noreferrer'),
      }));

    return [
      // Palette
      {
        id: 'workbench.action.showCommands',
        title: 'Show All Commands',
        keybinding: 'Ctrl+Shift+P',
        icon: VscListFlat,
        keepPaletteOpen: true,
        run: () => openPalette('commands'),
      },
      {
        id: 'workbench.action.quickOpen',
        title: 'Go to File...',
        category: 'Go',
        keybinding: 'Ctrl+P',
        icon: VscGoToFile,
        keepPaletteOpen: true,
        run: () => openPalette('files'),
      },
      {
        id: 'workbench.action.gotoSymbol',
        title: 'Go to Symbol in Editor...',
        category: 'Go',
        keybinding: 'Ctrl+Shift+O',
        icon: VscSymbolMethod,
        keepPaletteOpen: true,
        run: () => openPalette('symbols'),
      },
      {
        id: 'workbench.action.navigateBack',
        title: 'Back',
        category: 'Go',
        icon: VscArrowLeft,
        run: () => router.back(),
      },
      {
        id: 'workbench.action.navigateForward',
        title: 'Forward',
        category: 'Go',
        icon: VscArrowRight,
        run: () => window.history.forward(),
      },
      ...navigation,

      // Views
      {
        id: 'workbench.view.explorer',
        title: 'Show Explorer',
        category: 'View',
        keybinding: 'Ctrl+Shift+E',
        icon: VscFiles,
        run: () => showSideView('explorer'),
      },
      {
        id: 'workbench.view.search',
        title: 'Search: Find in Files',
        category: 'View',
        keybinding: 'Ctrl+Shift+F',
        icon: VscSearch,
        run: () => showSideView('search', { focus: true }),
      },
      {
        id: 'workbench.view.extensions',
        title: 'Show Extensions',
        category: 'View',
        keybinding: 'Ctrl+Shift+X',
        icon: VscExtensions,
        run: () => showSideView('extensions'),
      },
      {
        id: 'workbench.actions.view.problems',
        title: 'Show Problems',
        category: 'View',
        keybinding: 'Ctrl+Shift+M',
        icon: VscWarning,
        run: () => showPanel('problems'),
      },
      {
        id: 'workbench.action.output.toggleOutput',
        title: 'Show Output',
        category: 'View',
        keybinding: 'Ctrl+Shift+U',
        icon: VscOutput,
        run: () => showPanel('output'),
      },
      {
        id: 'workbench.action.terminal.toggleTerminal',
        title: 'Toggle Terminal',
        category: 'View',
        keybinding: 'Ctrl+`',
        icon: VscTerminal,
        checked: workbench.panelVisible && workbench.panelView === 'terminal',
        run: () => togglePanel('terminal'),
      },

      // Appearance
      {
        id: 'workbench.action.toggleSidebarVisibility',
        title: 'Toggle Primary Side Bar Visibility',
        category: 'View',
        keybinding: 'Ctrl+B',
        icon: VscLayoutSidebarLeft,
        checked: workbench.sidebarVisible && !workbench.zenMode,
        run: toggleSidebar,
      },
      {
        id: 'workbench.action.togglePanel',
        title: 'Toggle Panel Visibility',
        category: 'View',
        keybinding: 'Ctrl+J',
        icon: VscLayoutPanel,
        checked: workbench.panelVisible && !workbench.zenMode,
        run: () => togglePanel(),
      },
      {
        id: 'workbench.action.toggleMaximizedPanel',
        title: 'Toggle Maximized Panel',
        category: 'View',
        icon: VscScreenFull,
        checked: workbench.panelVisible && workbench.panelMaximized,
        run: togglePanelMaximized,
      },
      {
        id: 'workbench.action.toggleZenMode',
        title: 'Toggle Zen Mode',
        category: 'View',
        keybinding: 'K Z',
        icon: VscZoomIn,
        checked: workbench.zenMode,
        run: toggleZenMode,
      },
      {
        id: 'workbench.action.toggleFullScreen',
        title: 'Toggle Full Screen',
        category: 'View',
        keybinding: 'F11',
        icon: VscScreenFull,
        run: toggleFullScreen,
      },
      {
        id: 'editor.action.toggleMinimap',
        title: 'Toggle Minimap',
        category: 'View',
        icon: VscMap,
        checked: settings['editor.minimap.enabled'],
        run: () => updateSetting('editor.minimap.enabled', !settings['editor.minimap.enabled']),
      },
      {
        id: 'breadcrumbs.toggle',
        title: 'Toggle Breadcrumbs',
        category: 'View',
        icon: VscListFlat,
        checked: settings['breadcrumbs.enabled'],
        run: () => updateSetting('breadcrumbs.enabled', !settings['breadcrumbs.enabled']),
      },
      {
        id: 'workbench.action.toggleStatusbarVisibility',
        title: 'Toggle Status Bar Visibility',
        category: 'View',
        icon: VscLayoutPanel,
        checked: settings['workbench.statusBar.visible'],
        run: () =>
          updateSetting('workbench.statusBar.visible', !settings['workbench.statusBar.visible']),
      },
      {
        id: 'workbench.action.resetViewLocations',
        title: 'Reset View Locations',
        category: 'View',
        icon: VscRefresh,
        run: resetLayout,
      },

      // Editors
      {
        id: 'workbench.action.closeActiveEditor',
        title: 'Close Editor',
        category: 'View',
        keybinding: 'Alt+W',
        icon: VscClose,
        run: editor.closeActive,
      },
      {
        id: 'workbench.action.closeOtherEditors',
        title: 'Close Other Editors',
        category: 'View',
        icon: VscCloseAll,
        run: () => editor.closeOthers(),
      },
      {
        id: 'workbench.action.closeAllEditors',
        title: 'Close All Editors',
        category: 'View',
        icon: VscCloseAll,
        run: editor.closeAll,
      },
      {
        id: 'workbench.action.reopenClosedEditor',
        title: 'Reopen Closed Editor',
        category: 'View',
        keybinding: 'Alt+Shift+T',
        icon: VscReply,
        run: editor.reopenClosed,
      },

      // Preferences
      {
        id: 'workbench.action.selectTheme',
        title: 'Color Theme',
        category: 'Preferences',
        keybinding: 'K T',
        icon: VscSymbolColor,
        keepPaletteOpen: true,
        run: () => openPalette('themes'),
      },
      {
        id: 'workbench.action.openSettings',
        title: 'Open Settings',
        category: 'Preferences',
        keybinding: 'Ctrl+,',
        icon: VscSettingsGear,
        run: () => editor.open('/settings', { pin: true }),
      },

      // Contact
      ...(email
        ? [
            {
              id: 'contact.copyEmail',
              title: 'Copy Email Address',
              category: 'Contact',
              icon: VscCopy,
              run: () =>
                copyToClipboard(email.handle, `Copied ${email.handle} to the clipboard.`),
            },
          ]
        : []),
      {
        id: 'contact.copyLink',
        title: 'Copy Link to This Page',
        category: 'Contact',
        icon: VscLink,
        run: () =>
          copyToClipboard(
            new URL(pathname, window.location.origin).toString(),
            'Copied the link to this page.'
          ),
      },
      ...contact,

      // Run
      {
        id: 'workbench.action.debug.start',
        title: 'Start Debugging',
        category: 'Debug',
        icon: VscDebugStart,
        run: () =>
          notify('No bugs found. Shipping it. 🚀', {
            severity: 'success',
            source: 'Debugger',
            timeout: 4000,
          }),
      },
      {
        id: 'workbench.action.terminal.runFetch',
        title: 'Run Without Debugging',
        category: 'Debug',
        icon: VscWand,
        run: () => {
          showPanel('terminal');
          window.dispatchEvent(new CustomEvent('terminal:run', { detail: 'neofetch' }));
        },
      },
      {
        id: 'workbench.action.terminal.clear',
        title: 'Clear',
        category: 'Terminal',
        icon: VscClearAll,
        run: () => window.dispatchEvent(new CustomEvent('terminal:run', { detail: 'clear' })),
      },

      // Help
      {
        id: 'workbench.action.openRepository',
        title: 'View Source on GitHub',
        category: 'Help',
        icon: VscGithubInverted,
        run: () => window.open(profile.repository, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'workbench.action.openIssueReporter',
        title: 'Report Issue',
        category: 'Help',
        icon: VscIssues,
        run: () =>
          window.open(`${profile.repository}/issues/new/choose`, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'workbench.action.showAboutDialog',
        title: 'About',
        category: 'Help',
        icon: VscInfo,
        run: () =>
          notify(
            `${profile.name}'s Portfolio. Built with Next.js and React, styled after Visual Studio Code.`,
            {
              source: 'About',
              actions: [
                {
                  label: 'View Source',
                  primary: true,
                  run: () => window.open(profile.repository, '_blank', 'noopener,noreferrer'),
                },
              ],
            }
          ),
      },
      {
        id: 'workbench.action.reloadWindow',
        title: 'Reload Window',
        category: 'Developer',
        icon: VscBug,
        run: () => window.location.reload(),
      },
    ];
  }, [router, pathname, editor, settings, workbench]);
};

export const commandLabel = (command: Command) =>
  command.category ? `${command.category}: ${command.title}` : command.title;
