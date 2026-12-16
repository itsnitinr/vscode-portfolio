'use client';

import {
  VscBellSlash,
  VscChevronDown,
  VscClearAll,
  VscClose,
  VscError,
  VscInfo,
  VscPassFilled,
  VscWarning,
} from 'react-icons/vsc';

import {
  clearHistory,
  dismiss,
  useNotificationHistory,
  useNotifications,
  type Notification,
  type Severity,
} from '@/lib/notifications';

import styles from '@/styles/Notifications.module.css';

const ICONS: Record<Severity, React.ReactNode> = {
  info: <VscInfo size={16} className={styles.info} aria-hidden />,
  warning: <VscWarning size={16} className={styles.warning} aria-hidden />,
  error: <VscError size={16} className={styles.error} aria-hidden />,
  success: <VscPassFilled size={16} className={styles.success} aria-hidden />,
};

const Toast = ({ notification, onClose }: { notification: Notification; onClose: () => void }) => (
  <div className={styles.toast} role={notification.severity === 'error' ? 'alert' : 'status'}>
    <div className={styles.row}>
      {ICONS[notification.severity]}
      <p className={styles.message}>{notification.message}</p>
      <button
        type="button"
        className={styles.iconButton}
        onClick={onClose}
        aria-label="Clear Notification"
        title="Clear Notification"
      >
        <VscClose size={16} />
      </button>
    </div>
    {(notification.source || notification.actions) && (
      <div className={styles.footer}>
        <span className={styles.source}>{notification.source && `Source: ${notification.source}`}</span>
        <div className={styles.actions}>
          {notification.actions?.map(action => (
            <button
              key={action.label}
              type="button"
              className={action.primary ? styles.primary : styles.secondary}
              onClick={() => {
                action.run();
                onClose();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    )}
  </div>
);

interface NotificationsProps {
  centerOpen: boolean;
  onCloseCenter: () => void;
}

const Notifications = ({ centerOpen, onCloseCenter }: NotificationsProps) => {
  const toasts = useNotifications();
  const history = useNotificationHistory();

  if (centerOpen) {
    return (
      <div className={styles.center} role="dialog" aria-label="Notifications">
        <div className={styles.centerHeader}>
          <span>{history.length > 0 ? 'Notifications' : 'No New Notifications'}</span>
          <div className={styles.centerActions}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={clearHistory}
              aria-label="Clear All Notifications"
              title="Clear All Notifications"
            >
              <VscClearAll size={16} />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              onClick={onCloseCenter}
              aria-label="Hide Notifications"
              title="Hide Notifications"
            >
              <VscChevronDown size={16} />
            </button>
          </div>
        </div>
        {history.length === 0 ? (
          <p className={styles.empty}>
            <VscBellSlash size={16} aria-hidden /> You&apos;re all caught up.
          </p>
        ) : (
          <div className={styles.centerList}>
            {history.map(notification => (
              <Toast
                key={notification.id}
                notification={notification}
                onClose={() => dismiss(notification.id)}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.toasts} aria-live="polite">
      {toasts.map(notification => (
        <Toast
          key={notification.id}
          notification={notification}
          onClose={() => dismiss(notification.id)}
        />
      ))}
    </div>
  );
};

export default Notifications;
