'use client';

import Link from 'next/link';
import { useState } from 'react';
import { VscClose } from 'react-icons/vsc';

import FileIcon, { getTabTitle } from '@/components/FileIcon';
import { Route } from '@/portfolio.config';

import styles from '@/styles/Tab.module.css';

interface TabProps {
  route: Route;
  isActive: boolean;
  isPreview: boolean;
  onOpen: () => void;
  onPin: () => void;
  onClose: () => void;
  onMove: (fromPath: string) => void;
  onContextMenu: (x: number, y: number) => void;
}

const DRAG_TYPE = 'application/x-editor-tab';

const Tab = ({
  route,
  isActive,
  isPreview,
  onOpen,
  onPin,
  onClose,
  onMove,
  onContextMenu,
}: TabProps) => {
  const title = getTabTitle(route);
  const [dropTarget, setDropTarget] = useState(false);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      role="tab"
      aria-selected={isActive}
      className={`${styles.tab} ${isActive ? styles.active : ''} ${
        isPreview ? styles.preview : ''
      } ${dropTarget ? styles.dropTarget : ''} ${dragging ? styles.dragging : ''}`}
      title={isPreview ? `${title} (preview, double-click to keep open)` : title}
      draggable
      onDragStart={e => {
        e.dataTransfer.setData(DRAG_TYPE, route.path);
        e.dataTransfer.effectAllowed = 'move';
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      onDragOver={e => {
        if (e.dataTransfer.types.includes(DRAG_TYPE)) {
          e.preventDefault();
          setDropTarget(true);
        }
      }}
      onDragLeave={() => setDropTarget(false)}
      onDrop={e => {
        e.preventDefault();
        setDropTarget(false);
        onMove(e.dataTransfer.getData(DRAG_TYPE));
      }}
      onDoubleClick={onPin}
      onContextMenu={e => {
        e.preventDefault();
        onContextMenu(e.clientX, e.clientY);
      }}
      // Middle-click closes the tab instead of opening a new browser tab
      onMouseDown={e => {
        if (e.button === 1) e.preventDefault();
      }}
      onAuxClick={e => {
        if (e.button === 1) {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <Link
        href={route.path}
        className={styles.link}
        draggable={false}
        onClick={onOpen}
      >
        <FileIcon route={route} size={16} />
        <span className={styles.title}>{title}</span>
      </Link>
      <button
        type="button"
        className={styles.close}
        onClick={onClose}
        aria-label={`Close ${title}`}
        title="Close (Alt+W)"
      >
        <VscClose size={16} />
      </button>
    </div>
  );
};

export default Tab;
