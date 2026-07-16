import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppNotification } from '../notifications/types';
import { NotificationPreferences, PreferenceChannelUpdate } from '../notifications/preferenceTypes';
import { Message } from '../messages/types';
import { INITIAL_NOTIFICATIONS } from '../notifications/demoData';
import { INITIAL_MESSAGES } from '../messages/demoData';
import { DEFAULT_PERSISTED_STATE } from './defaults';
import { loadPersistedState, savePersistedState, clearPersistedState } from './storage';
import { PersistedState, PersistedMessage } from './types';
import {
  OsPermissionStatus,
  getPermissionStatus,
  requestPermission,
} from '../notifications/notificationService';
import { syncScheduledNotifications, cancelAllMeridianNotifications } from '../notifications/scheduler';
import { PersistedPaymentState } from '../payment/types';
import { getDefaultPaymentState } from '../payment/paymentService';

// ─── Hydration helpers ────────────────────────────────────────────────────────

function hydrateNotifications(readIds: Set<string>): AppNotification[] {
  return INITIAL_NOTIFICATIONS.map((n) => ({ ...n, isRead: readIds.has(n.id) }));
}

function hydrateUserMessages(persisted: PersistedMessage[]): Message[] {
  return persisted.map((m) => ({
    id: m.id,
    sender: 'traveller' as const,
    text: m.text,
    timestamp: new Date(m.timestampISO),
    showTimestampBefore: false,
    timestampLabel: null,
    type: m.type,
    requestCategory: m.requestCategory,
  }));
}

function serializeMessage(msg: Message): PersistedMessage {
  return {
    id: msg.id,
    text: msg.text,
    timestampISO: msg.timestamp.toISOString(),
    type: msg.type,
    requestCategory: msg.requestCategory,
  };
}

// ─── Context interface ────────────────────────────────────────────────────────

interface AppStoreContextValue {
  isHydrating: boolean;
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  notificationPreferences: NotificationPreferences;
  updateNotificationPreference: (update: PreferenceChannelUpdate) => void;
  conversationMessages: Message[];
  addConversationMessage: (msg: Message) => void;
  resetDemoState: () => Promise<void>;
  // Push permission
  osPermissionStatus: OsPermissionStatus;
  requestPushPermission: () => Promise<OsPermissionStatus>;
  // Payment
  paymentState: PersistedPaymentState;
  updatePaymentState: (patch: Partial<PersistedPaymentState>) => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────────────────

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);

  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    hydrateNotifications(new Set(DEFAULT_PERSISTED_STATE.notificationReadIds)),
  );
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>(
    DEFAULT_PERSISTED_STATE.notificationPreferences,
  );
  const [conversationMessages, setConversationMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [osPermissionStatus, setOsPermissionStatus] = useState<OsPermissionStatus>('undetermined');
  const [paymentState, setPaymentState] = useState<PersistedPaymentState>(
    DEFAULT_PERSISTED_STATE.paymentState,
  );

  // Ref holds the latest persisted state so async saves use current values
  const stateRef = useRef<PersistedState>({ ...DEFAULT_PERSISTED_STATE });

  async function persist(patch: Partial<PersistedState>) {
    const next = { ...stateRef.current, ...patch };
    stateRef.current = next;
    await savePersistedState(next);
  }

  // ── Hydrate from AsyncStorage on mount ────────────────────────────────────

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const stored = await loadPersistedState();
      if (cancelled) return;

      stateRef.current = stored;
      setNotifications(hydrateNotifications(new Set(stored.notificationReadIds)));
      setNotificationPreferences(stored.notificationPreferences);
      const userMsgs = hydrateUserMessages(stored.userMessages);
      if (userMsgs.length > 0) {
        setConversationMessages([...INITIAL_MESSAGES, ...userMsgs]);
      }
      // paymentState may be missing in old persisted state — default gracefully
      setPaymentState(stored.paymentState ?? getDefaultPaymentState());
      setIsHydrating(false);

      // Check OS permission status and sync scheduled notifications.
      // Runs after hydration so preferences are current.
      const perm = await getPermissionStatus();
      if (!cancelled) setOsPermissionStatus(perm);
      syncScheduledNotifications(stored.notificationPreferences).catch(() => {});
    }

    hydrate();
    return () => { cancelled = true; };
  }, []);

  // ── Notification actions ──────────────────────────────────────────────────

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, isRead: true } : n));
      persist({ notificationReadIds: next.filter((n) => n.isRead).map((n) => n.id) });
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, isRead: true }));
      persist({ notificationReadIds: next.map((n) => n.id) });
      return next;
    });
  }, []);

  // ── Preference actions ────────────────────────────────────────────────────

  const updateNotificationPreference = useCallback((update: PreferenceChannelUpdate) => {
    setNotificationPreferences((prev) => {
      const next: NotificationPreferences = {
        ...prev,
        [update.id]: { ...prev[update.id], [update.channel]: update.value },
      };
      persist({ notificationPreferences: next });
      // When a push preference changes, resync scheduled notifications in background
      if (update.channel === 'push') {
        syncScheduledNotifications(next).catch(() => {});
      }
      return next;
    });
  }, []);

  // ── Push permission ───────────────────────────────────────────────────────

  const requestPushPermission = useCallback(async (): Promise<OsPermissionStatus> => {
    const status = await requestPermission();
    setOsPermissionStatus(status);
    // If newly granted, sync schedules immediately with current preferences
    if (status === 'granted') {
      syncScheduledNotifications(stateRef.current.notificationPreferences).catch(() => {});
    }
    return status;
  }, []);

  // ── Message actions ───────────────────────────────────────────────────────

  const addConversationMessage = useCallback((msg: Message) => {
    setConversationMessages((prev) => {
      const next = [...prev, msg];
      if (msg.sender === 'traveller') {
        const userMsgs = next.filter((m) => m.sender === 'traveller').map(serializeMessage);
        persist({ userMessages: userMsgs });
      }
      return next;
    });
  }, []);

  // ── Payment actions ───────────────────────────────────────────────────────

  const updatePaymentState = useCallback((patch: Partial<PersistedPaymentState>) => {
    setPaymentState((prev) => {
      const next = { ...prev, ...patch };
      persist({ paymentState: next });
      return next;
    });
  }, []);

  // ── Demo reset ────────────────────────────────────────────────────────────

  const resetDemoState = useCallback(async () => {
    await clearPersistedState();
    // Cancel all MERIDIAN-managed scheduled notifications
    cancelAllMeridianNotifications().catch(() => {});
    const defaults = DEFAULT_PERSISTED_STATE;
    stateRef.current = { ...defaults };
    setNotifications(hydrateNotifications(new Set(defaults.notificationReadIds)));
    setNotificationPreferences(defaults.notificationPreferences);
    setConversationMessages(INITIAL_MESSAGES);
    setPaymentState(getDefaultPaymentState());
  }, []);

  return (
    <AppStoreContext.Provider
      value={{
        isHydrating,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        notificationPreferences,
        updateNotificationPreference,
        conversationMessages,
        addConversationMessage,
        resetDemoState,
        osPermissionStatus,
        requestPushPermission,
        paymentState,
        updatePaymentState,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider');
  return ctx;
}
