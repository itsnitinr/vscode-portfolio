'use client';

import { VscCopy, VscLinkExternal, VscMail } from 'react-icons/vsc';

import { copyToClipboard } from '@/lib/commands';
import { socials } from '@/portfolio.config';

import styles from '@/styles/ContactCode.module.css';

const email = socials.find((s) => s.id === 'email');

const ContactCode = () => {
  return (
    <div className={styles.wrapper}>
      <div className={styles.code} role="list" aria-label="Contact links">
        <p className={styles.line} aria-hidden="true">
          <span className={styles.comment}>
            {'/* I usually reply within a day */'}
          </span>
        </p>
        <p className={styles.line} aria-hidden="true">
          <span className={styles.selector}>.socials</span>{' '}
          <span className={styles.punct}>&#123;</span>
        </p>
        {socials.map((item) => (
          <div className={styles.line} key={item.id} role="listitem">
            <span className={styles.indent} />
            <span className={styles.property}>{item.id}</span>
            <span className={styles.punct}>: </span>
            <a
              className={styles.value}
              href={item.href}
              target={item.href.startsWith('mailto:') ? undefined : '_blank'}
              rel="noopener noreferrer"
            >
              &quot;{item.handle}&quot;
            </a>
            <span className={styles.punct}>;</span>
            <span className={styles.actions}>
              <button
                type="button"
                className={styles.action}
                title={`Copy ${item.id}`}
                aria-label={`Copy ${item.id}`}
                onClick={() =>
                  copyToClipboard(
                    item.id === 'email' ? item.handle : item.href,
                    `Copied ${item.id} to the clipboard.`,
                  )
                }
              >
                <VscCopy />
              </button>
              <a
                className={styles.action}
                href={item.href}
                target={item.href.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                title={`Open ${item.id}`}
                aria-label={`Open ${item.id}`}
              >
                <VscLinkExternal />
              </a>
            </span>
          </div>
        ))}
        <p className={styles.line} aria-hidden="true">
          <span className={styles.punct}>&#125;</span>
        </p>
      </div>

      {email && (
        <div className={styles.cta}>
          <a className={styles.primary} href={email.href}>
            <VscMail /> Send an email
          </a>
          <button
            type="button"
            className={styles.secondary}
            onClick={() =>
              copyToClipboard(email.handle, `Copied ${email.handle} to the clipboard.`)
            }
          >
            <VscCopy /> Copy address
          </button>
        </div>
      )}
    </div>
  );
};

export default ContactCode;
