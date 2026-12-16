'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { VscError, VscWarning } from 'react-icons/vsc';

import styles from '@/styles/EditorMessage.module.css';

interface EditorMessageProps {
  severity: 'error' | 'warning';
  message: string;
  detail?: ReactNode;
  children?: ReactNode;
}

// The placeholder VS Code shows in place of an editor it couldn't open
const EditorMessage = ({ severity, message, detail, children }: EditorMessageProps) => {
  const Icon = severity === 'error' ? VscError : VscWarning;
  return (
    <div className={styles.wrapper} role="alert">
      <div className={styles.box}>
        <p className={styles.message}>
          <Icon className={styles[severity]} aria-hidden="true" />
          <span>{message}</span>
        </p>
        {detail && <div className={styles.detail}>{detail}</div>}
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </div>
  );
};

export const EditorMessageLink = ({
  href,
  children,
  primary,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) => (
  <Link href={href} className={primary ? styles.primary : styles.secondary}>
    {children}
  </Link>
);

export const EditorMessageButton = ({
  onClick,
  children,
  primary,
}: {
  onClick: () => void;
  children: ReactNode;
  primary?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={primary ? styles.primary : styles.secondary}
  >
    {children}
  </button>
);

export default EditorMessage;
