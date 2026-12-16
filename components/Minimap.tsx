'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { getEditor } from '@/lib/headings';

import styles from '@/styles/Minimap.module.css';

const WIDTH = 90;

interface Geometry {
  // Scale from page pixels to minimap pixels
  scale: number;
  // How far the minimap itself is scrolled when the page is taller than it
  offset: number;
  sliderTop: number;
  sliderHeight: number;
}

// Draws every line of text in the editor as a thin bar in its own color,
// which gives the same at-a-glance shape as VS Code's minimap
const drawPage = (canvas: HTMLCanvasElement, editor: HTMLElement, scale: number) => {
  const dpr = window.devicePixelRatio || 1;
  const height = Math.ceil(editor.scrollHeight * scale);
  canvas.width = WIDTH * dpr;
  canvas.height = height * dpr;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, WIDTH, height);
  ctx.globalAlpha = 0.75;

  const origin = editor.getBoundingClientRect();
  const colors = new Map<Element, string>();
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null;

  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || !node.textContent?.trim()) continue;

    let color = colors.get(parent);
    if (!color) {
      color = getComputedStyle(parent).color;
      colors.set(parent, color);
    }
    ctx.fillStyle = color;

    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (rect.width === 0) continue;
      const x = (rect.left - origin.left) * scale;
      const y = (rect.top - origin.top + editor.scrollTop) * scale;
      ctx.fillRect(x, y + rect.height * scale * 0.25, rect.width * scale, Math.max(1, rect.height * scale * 0.5));
    }
  }
};

const Minimap = () => {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<{ startY: number; startScroll: number } | null>(null);
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  useEffect(() => {
    const editor = getEditor();
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!editor || !canvas || !container) return;

    let frame = 0;
    let scale = 0.1;

    const measure = () => {
      const { scrollTop, scrollHeight, clientHeight } = editor;
      const contentHeight = scrollHeight * scale;
      const visibleHeight = container.clientHeight;
      const maxScroll = Math.max(1, scrollHeight - clientHeight);
      const offset =
        contentHeight > visibleHeight
          ? (scrollTop / maxScroll) * (contentHeight - visibleHeight)
          : 0;
      setGeometry({
        scale,
        offset,
        sliderTop: scrollTop * scale - offset,
        sliderHeight: Math.max(12, clientHeight * scale),
      });
    };

    const redraw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Hidden on narrow screens; nothing to draw
        if (container.offsetParent === null) return;
        scale = Math.min(0.12, WIDTH / Math.max(1, editor.clientWidth));
        drawPage(canvas, editor, scale);
        measure();
      });
    };

    redraw();
    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(editor);
    if (editor.firstElementChild) resizeObserver.observe(editor.firstElementChild);
    const mutationObserver = new MutationObserver(redraw);
    mutationObserver.observe(editor, { childList: true, subtree: true, characterData: true });
    // Colors change with the theme
    const themeObserver = new MutationObserver(redraw);
    themeObserver.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    editor.addEventListener('scroll', measure, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      themeObserver.disconnect();
      editor.removeEventListener('scroll', measure);
    };
  }, [pathname]);

  const scrollTo = (clientY: number) => {
    const editor = getEditor();
    const container = containerRef.current;
    if (!editor || !container || !geometry) return;
    const y = clientY - container.getBoundingClientRect().top + geometry.offset;
    editor.scrollTo({ top: y / geometry.scale - editor.clientHeight / 2 });
  };

  return (
    <div
      ref={containerRef}
      className={styles.minimap}
      aria-hidden
      onPointerDown={e => {
        const editor = getEditor();
        if (!editor || !geometry) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const target = e.target as HTMLElement;
        if (!target.dataset.slider) scrollTo(e.clientY);
        draggingRef.current = { startY: e.clientY, startScroll: editor.scrollTop };
      }}
      onPointerMove={e => {
        const editor = getEditor();
        const drag = draggingRef.current;
        if (!editor || !drag || !geometry) return;
        const container = containerRef.current!;
        // Map slider movement to page scroll, accounting for minimap scrolling
        const track = Math.min(container.clientHeight, editor.scrollHeight * geometry.scale) - geometry.sliderHeight;
        const ratio = (editor.scrollHeight - editor.clientHeight) / Math.max(1, track);
        editor.scrollTo({ top: drag.startScroll + (e.clientY - drag.startY) * ratio, behavior: 'instant' });
      }}
      onPointerUp={() => {
        draggingRef.current = null;
      }}
    >
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        style={{ transform: `translateY(${-(geometry?.offset ?? 0)}px)` }}
      />
      {geometry && (
        <div
          data-slider="true"
          className={styles.slider}
          style={{ transform: `translateY(${geometry.sliderTop}px)`, height: geometry.sliderHeight }}
        />
      )}
    </div>
  );
};

export default Minimap;
