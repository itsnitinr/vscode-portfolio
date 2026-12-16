'use client';

import { useRef } from 'react';

import styles from '@/styles/Sash.module.css';

interface SashProps {
  orientation: 'vertical' | 'horizontal';
  // Called while dragging with the distance moved since the drag started
  onResize: (delta: number) => void;
  onResizeStart?: () => void;
  onReset?: () => void;
  label: string;
  className?: string;
  // Keyboard resizing; positive grows the panel
  onStep?: (step: number) => void;
}

// The draggable edge between two parts of the workbench. Double-click resets.
const Sash = ({
  orientation,
  onResize,
  onResizeStart,
  onReset,
  onStep,
  label,
  className = '',
}: SashProps) => {
  const startRef = useRef<number | null>(null);
  const coordinate = (e: React.PointerEvent) =>
    orientation === 'vertical' ? e.clientX : e.clientY;

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      tabIndex={0}
      className={`${styles.sash} ${styles[orientation]} ${className}`}
      onPointerDown={e => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        startRef.current = coordinate(e);
        onResizeStart?.();
        document.documentElement.dataset.resizing = orientation;
      }}
      onPointerMove={e => {
        if (startRef.current === null) return;
        onResize(coordinate(e) - startRef.current);
      }}
      onPointerUp={e => {
        startRef.current = null;
        e.currentTarget.releasePointerCapture(e.pointerId);
        delete document.documentElement.dataset.resizing;
      }}
      onPointerCancel={() => {
        startRef.current = null;
        delete document.documentElement.dataset.resizing;
      }}
      onDoubleClick={onReset}
      onKeyDown={e => {
        if (!onStep) return;
        const grow = orientation === 'vertical' ? 'ArrowRight' : 'ArrowUp';
        const shrink = orientation === 'vertical' ? 'ArrowLeft' : 'ArrowDown';
        if (e.key === grow || e.key === shrink) {
          e.preventDefault();
          onStep((e.key === grow ? 1 : -1) * (e.shiftKey ? 50 : 10));
        }
      }}
    />
  );
};

export default Sash;
