// ─── MERIDIAN Notification Service ───────────────────────────────────────────
//
// Clean boundary for all local device notification operations.
// The rest of the app never imports expo-notifications directly —
// only this file and scheduler.ts do.
//
// Architecture: local device notifications only. No push tokens, no APNs
// server, no FCM backend. Future remote delivery can be added here by
// extending requestPermission() to also register an Expo push token and
// augmenting scheduleNotification() with a remote fallback — all without
// touching screens or the store.
// ─────────────────────────────────────────────────────────────────────────────

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// ─── Types ────────────────────────────────────────────────────────────────────

export type OsPermissionStatus = 'granted' | 'denied' | 'undetermined' | 'unavailable';

export interface LocalNotificationOptions {
  identifier: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  /** If omitted the notification is delivered immediately. */
  triggerDate?: Date;
}

/**
 * Route payload embedded in notification data.
 * Deep-link targets are encoded as stable route descriptors, never display text.
 */
export type NotificationRoute =
  | { route: 'Journey' }
  | { route: 'Payment' }
  | { route: 'DayDetail'; dayId: string }
  | { route: 'DocumentDetail'; documentId: string }
  | { route: 'DocumentViewer'; documentId: string };

// ─── One-time setup ───────────────────────────────────────────────────────────

/**
 * Configure foreground notification presentation. Call once at app entry before
 * the root component renders so the handler is in place before any notification fires.
 */
export function configureNotificationHandler(): void {
  if (Platform.OS === 'web') return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,    // legacy field (SDK < 57)
      shouldShowBanner: true,   // show system banner while app is open (SDK 57+)
      shouldShowList: true,     // show in notification list (SDK 57+)
      shouldPlaySound: false,   // MERIDIAN is discreet — no sound
      shouldSetBadge: true,
    }),
  });
}

/**
 * Create the Android notification channel. Safe to call on every cold start —
 * Android merges duplicate channel registrations with the same ID.
 * No-op on iOS and web.
 */
export async function configureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('meridian-updates', {
    name: 'Meridian Updates',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200],
    lightColor: '#A8895C',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    showBadge: true,
  });
}

// ─── Permissions ──────────────────────────────────────────────────────────────

function mapStatus(raw: string): OsPermissionStatus {
  if (raw === 'granted') return 'granted';
  if (raw === 'denied') return 'denied';
  if (raw === 'undetermined') return 'undetermined';
  return 'unavailable';
}

/** Read current OS permission status without prompting. */
export async function getPermissionStatus(): Promise<OsPermissionStatus> {
  if (Platform.OS === 'web') return 'unavailable';
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return mapStatus(status);
  } catch {
    return 'unavailable';
  }
}

/**
 * Request OS notification permission. Returns the resulting status.
 * After the first denial, iOS will not show the OS prompt again —
 * only the Settings app can re-enable it.
 */
export async function requestPermission(): Promise<OsPermissionStatus> {
  if (Platform.OS === 'web') return 'unavailable';
  try {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: false },
    });
    return mapStatus(status);
  } catch {
    return 'unavailable';
  }
}

// ─── Scheduling ───────────────────────────────────────────────────────────────

/**
 * Schedule a local notification with a stable identifier.
 * Any existing notification with the same identifier is cancelled first,
 * preventing duplicates. Returns the identifier on success, null on failure.
 */
export async function scheduleNotification(
  opts: LocalNotificationOptions,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  try {
    const status = await getPermissionStatus();
    if (status !== 'granted') return null;

    // Cancel first — expo-notifications rejects duplicate identifiers
    await cancelNotification(opts.identifier);

    let trigger: Notifications.SchedulableNotificationTriggerInput;
    if (opts.triggerDate) {
      trigger = {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: opts.triggerDate,
        channelId: 'meridian-updates',
      };
    } else {
      // Immediate delivery
      trigger = {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        repeats: false,
        channelId: 'meridian-updates',
      };
    }

    await Notifications.scheduleNotificationAsync({
      identifier: opts.identifier,
      content: {
        title: opts.title,
        body: opts.body,
        data: opts.data ?? {},
      },
      trigger,
    });

    return opts.identifier;
  } catch (e) {
    if (__DEV__) console.warn('[MERIDIAN] Failed to schedule notification:', e);
    return null;
  }
}

/** Cancel a single scheduled notification by its stable identifier. */
export async function cancelNotification(identifier: string): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch {
    // Notification may not have been scheduled — ignore
  }
}

/** Cancel every scheduled local notification. Used on demo reset. */
export async function cancelAllScheduledNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    if (__DEV__) console.warn('[MERIDIAN] Failed to cancel all scheduled notifications');
  }
}

// ─── Deep-link extraction ────────────────────────────────────────────────────

/**
 * Extract a typed NotificationRoute from a notification response payload.
 * Returns null if the payload is missing or unrecognised.
 */
export function extractNotificationRoute(
  response: Notifications.NotificationResponse,
): NotificationRoute | null {
  const data = response.notification.request.content.data as Record<string, unknown> | undefined;
  if (!data) return null;

  const route = data.route;
  if (route === 'Journey') return { route: 'Journey' };
  if (route === 'Payment') return { route: 'Payment' };
  if (route === 'DayDetail' && typeof data.dayId === 'string') {
    return { route: 'DayDetail', dayId: data.dayId };
  }
  if (route === 'DocumentDetail' && typeof data.documentId === 'string') {
    return { route: 'DocumentDetail', documentId: data.documentId };
  }
  if (route === 'DocumentViewer' && typeof data.documentId === 'string') {
    return { route: 'DocumentViewer', documentId: data.documentId };
  }
  return null;
}

// ─── Pending cold-start route ─────────────────────────────────────────────────
//
// When the app is launched by tapping a notification (cold start), the response
// is detected in AppShell before AuthenticatedShell mounts. The route is stored
// here and consumed once navigation is ready.

let _pendingRoute: NotificationRoute | null = null;

export function setPendingNotificationRoute(route: NotificationRoute): void {
  _pendingRoute = route;
}

/** Read and clear the pending route. Returns null if none queued. */
export function consumePendingNotificationRoute(): NotificationRoute | null {
  const r = _pendingRoute;
  _pendingRoute = null;
  return r;
}

// ─── Dev test notification ────────────────────────────────────────────────────
//
// Triggers a local notification 5 seconds from now.
// Callable from ProfileScreen (long-press version number) or JS console.
// No-op in production builds (__DEV__ === false).
//
// Usage from console:
//   import('./src/notifications/notificationService').then(m => m.scheduleTestNotification())

export async function scheduleTestNotification(): Promise<void> {
  if (!__DEV__ || Platform.OS === 'web') return;
  try {
    const status = await getPermissionStatus();
    if (status !== 'granted') {
      console.warn('[MERIDIAN DEV] Cannot schedule test notification — permission not granted');
      return;
    }
    await cancelNotification('meridian-dev-test');
    await Notifications.scheduleNotificationAsync({
      identifier: 'meridian-dev-test',
      content: {
        title: 'Test notification',
        body: 'MERIDIAN local notification is working.',
        data: { route: 'Journey' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        repeats: false,
        channelId: 'meridian-updates',
      },
    });
    console.log('[MERIDIAN DEV] Test notification scheduled — fires in 5 s');
  } catch (e) {
    console.warn('[MERIDIAN DEV] Failed to schedule test notification:', e);
  }
}
