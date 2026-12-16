import { useSyncExternalStore } from 'react';

// Toast notifications in the bottom-right corner, like VS Code's. Anything can
// call notify(); the Notifications component renders them.

export type Severity = 'info' | 'warning' | 'error' | 'success';

export interface NotificationAction {
  label: string;
  run: () => void;
  primary?: boolean;
}

export interface Notification {
  id: number;
  message: string;
  severity: Severity;
  source?: string;
  actions?: NotificationAction[];
  // Milliseconds before it hides itself; sticky when omitted
  timeout?: number;
}

let notifications: Notification[] = [];
// Everything shown this visit, for the notification center
let history: Notification[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach(listener => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const EMPTY: Notification[] = [];

export const useNotifications = () =>
  useSyncExternalStore(subscribe, () => notifications, () => EMPTY);

export const useNotificationHistory = () =>
  useSyncExternalStore(subscribe, () => history, () => EMPTY);

export const dismiss = (id: number) => {
  notifications = notifications.filter(n => n.id !== id);
  emit();
};

export const dismissAll = () => {
  notifications = [];
  emit();
};

export const clearHistory = () => {
  notifications = [];
  history = [];
  emit();
};

export const notify = (
  message: string,
  options: Omit<Notification, 'id' | 'message' | 'severity'> & { severity?: Severity } = {}
) => {
  const notification: Notification = {
    id: nextId++,
    message,
    severity: options.severity ?? 'info',
    ...options,
  };
  // Keep at most three on screen, newest at the bottom
  notifications = [...notifications.slice(-2), notification];
  history = [notification, ...history].slice(0, 20);
  emit();

  if (notification.timeout) {
    setTimeout(() => dismiss(notification.id), notification.timeout);
  }
  return notification.id;
};
