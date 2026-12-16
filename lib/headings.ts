'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

// Headings of the page in the editor, read from the DOM. Powers the Outline
// view, "Go to Symbol", sticky breadcrumbs and the minimap.

export interface PageHeading {
  element: HTMLElement;
  text: string;
  level: 1 | 2 | 3;
}

export const EDITOR_ID = 'main-editor';

export const getEditor = () => document.getElementById(EDITOR_ID);

export const readHeadings = (): PageHeading[] => {
  const editor = getEditor();
  if (!editor) return [];
  return [...editor.querySelectorAll<HTMLElement>('h1, h2, h3')]
    .filter(heading => heading.textContent?.trim() && heading.checkVisibility())
    .map(element => ({
      element,
      text: element.textContent!.trim(),
      level: Number(element.tagName[1]) as 1 | 2 | 3,
    }));
};

// Offset from the top of the editor at which a heading counts as current
const ACTIVE_OFFSET = 96;

export const usePageHeadings = () => {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<PageHeading[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const editor = getEditor();
    if (!editor) return;

    let frame = 0;
    let current: PageHeading[] = [];

    const updateActive = () => {
      const top = editor.getBoundingClientRect().top + ACTIVE_OFFSET;
      let index = -1;
      current.forEach((heading, i) => {
        if (heading.element.getBoundingClientRect().top <= top) index = i;
      });
      setActiveIndex(index);
    };

    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = readHeadings();
        const changed =
          next.length !== current.length ||
          next.some((heading, i) => heading.element !== current[i]?.element);
        if (changed) {
          current = next;
          setHeadings(next);
        }
        updateActive();
      });
    };

    refresh();
    // Pages stream in and change as data loads, so keep watching
    const observer = new MutationObserver(refresh);
    observer.observe(editor, { childList: true, subtree: true, characterData: true });
    editor.addEventListener('scroll', updateActive, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      editor.removeEventListener('scroll', updateActive);
    };
  }, [pathname]);

  return { headings, activeIndex };
};

export const revealHeading = (element: HTMLElement) => {
  element.scrollIntoView({ block: 'start' });
  flashElement(element);
};

// Briefly highlights an element after jumping to it
export const flashElement = (element: HTMLElement) => {
  element.animate(
    [
      { backgroundColor: 'rgba(var(--accent-color-rgb), 0.25)' },
      { backgroundColor: 'transparent' },
    ],
    { duration: 1200, easing: 'ease-out' }
  );
};

const findText = (editor: HTMLElement, text: string) => {
  const needle = text.toLowerCase();
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const index = node.textContent?.toLowerCase().indexOf(needle) ?? -1;
    if (index !== -1 && node.parentElement?.checkVisibility()) {
      return { node, index };
    }
  }
  return null;
};

// Scrolls to a search match in the editor and highlights it with the CSS
// Custom Highlight API. Looks for the whole line first so the right
// occurrence is picked, then for the matched text alone. Retries while the
// page is still loading after navigation.
export const revealText = (line: string, start: number, end: number, attempts = 20) => {
  const editor = getEditor();
  if (!editor) return;

  const inLine = findText(editor, line);
  const found = inLine
    ? { node: inLine.node, from: inLine.index + start, to: inLine.index + end }
    : (() => {
        const match = findText(editor, line.slice(start, end));
        return match && { node: match.node, from: match.index, to: match.index + end - start };
      })();

  if (!found) {
    if (attempts > 0) setTimeout(() => revealText(line, start, end, attempts - 1), 100);
    return;
  }

  const range = new Range();
  range.setStart(found.node, found.from);
  range.setEnd(found.node, found.to);
  found.node.parentElement?.scrollIntoView({ block: 'center' });

  if ('highlights' in CSS) {
    CSS.highlights.set('search-match', new Highlight(range));
    setTimeout(() => CSS.highlights.delete('search-match'), 2500);
  } else if (found.node.parentElement) {
    flashElement(found.node.parentElement);
  }
};
