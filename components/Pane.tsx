'use client';

import { useState } from 'react';
import { VscChevronRight } from 'react-icons/vsc';

import styles from '@/styles/Pane.module.css';

interface PaneProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  // Shown after the title, e.g. a count
  badge?: React.ReactNode;
  // Buttons on the right of the header, shown on hover
  actions?: React.ReactNode;
  grow?: boolean;
}

// A collapsible section of a side bar view, like "OPEN EDITORS" or "OUTLINE"
const Pane = ({ title, children, defaultOpen = true, badge, actions, grow }: PaneProps) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className={`${styles.pane} ${open && grow ? styles.grow : ''}`}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <VscChevronRight
            size={16}
            className={`${styles.chevron} ${open ? styles.open : ''}`}
            aria-hidden
          />
          <span className={styles.title}>{title}</span>
          {badge !== undefined && <span className={styles.badge}>{badge}</span>}
        </button>
        {actions && open && <div className={styles.actions}>{actions}</div>}
      </div>
      {open && <div className={styles.body}>{children}</div>}
    </section>
  );
};

export const PaneAction = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    className={styles.action}
    onClick={onClick}
    aria-label={label}
    title={label}
  >
    {children}
  </button>
);

export default Pane;
