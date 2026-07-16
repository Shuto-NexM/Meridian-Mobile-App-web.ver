// ─── MERIDIAN Notification Scheduler ─────────────────────────────────────────
//
// Manages the full lifecycle of MERIDIAN's scheduled local notifications.
// Driven entirely by local journey data — no network required.
//
// Stable identifiers ensure no duplicate notifications accumulate:
// scheduling with an existing identifier cancels the old one first.
// Preferences are checked before every schedule — disabled types are cancelled.
// ─────────────────────────────────────────────────────────────────────────────

import { NotificationPreferences } from './preferenceTypes';
import {
  getPermissionStatus,
  scheduleNotification,
  cancelNotification,
} from './notificationService';

// ─── Stable notification identifiers ─────────────────────────────────────────
//
// These are the only identifiers MERIDIAN manages. Keep them stable — they are
// used for cancel-before-reschedule deduplication.

export const NOTIFICATION_IDS = {
  JOURNEY_REMINDER:   'meridian-journey-reminder',
  PAYMENT_REMINDER:   'meridian-payment-due',
  DAILY_REMINDER:     'meridian-daily-reminder-18oct',
  DOCUMENT_SHINKANSEN: 'meridian-document-shinkansen',
} as const;

// ─── Scenario dates ───────────────────────────────────────────────────────────
//
// Derived from the Japan in Autumn demo journey (14–25 October 2026).
// All dates are in the future relative to the current real-world date (July 2026).

/** A. Journey reminder — 3 days before Japan in Autumn departs (Oct 14) */
const JOURNEY_REMINDER_DATE   = new Date('2026-10-11T09:00:00');

/** B. Payment reminder — 2 days before the demo payment due date (Sept 30) */
const PAYMENT_REMINDER_DATE   = new Date('2026-09-28T09:00:00');

/** C. Daily reminder — morning of Oct 18 Kyoto day, before 6:30 AM transfer */
const DAILY_REMINDER_DATE     = new Date('2026-10-18T06:00:00');

/** D. Document available — when Shinkansen tickets were issued (Oct 1) */
const DOCUMENT_AVAILABLE_DATE = new Date('2026-10-01T10:00:00');

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isFuture(date: Date): boolean {
  return date.getTime() > Date.now();
}

// ─── Sync ────────────────────────────────────────────────────────────────────

/**
 * Ensure scheduled notifications match the user's current push preferences.
 *
 * Called:
 * - After store hydration completes (app startup)
 * - Whenever a Push preference toggle changes
 * - After demo reset
 *
 * Each scenario: if push is enabled AND permission is granted AND the target
 * date is in the future → schedule. Otherwise cancel.
 *
 * This is idempotent — safe to call multiple times.
 */
export async function syncScheduledNotifications(
  preferences: NotificationPreferences,
): Promise<void> {
  const status = await getPermissionStatus();
  const canDeliver = status === 'granted';

  // A. Journey reminder — gated on journey_status_changed push preference
  if (
    canDeliver &&
    preferences.journey_status_changed.push &&
    isFuture(JOURNEY_REMINDER_DATE)
  ) {
    await scheduleNotification({
      identifier: NOTIFICATION_IDS.JOURNEY_REMINDER,
      title: 'Your journey begins soon',
      body: 'Japan in Autumn begins in 3 days. Your Travel Book is ready.',
      data: { route: 'Journey' },
      triggerDate: JOURNEY_REMINDER_DATE,
    });
  } else {
    await cancelNotification(NOTIFICATION_IDS.JOURNEY_REMINDER);
  }

  // B. Payment reminder — gated on payment_due push preference
  if (
    canDeliver &&
    preferences.payment_due.push &&
    isFuture(PAYMENT_REMINDER_DATE)
  ) {
    await scheduleNotification({
      identifier: NOTIFICATION_IDS.PAYMENT_REMINDER,
      title: 'Final journey balance due',
      body: 'Your final journey balance is due on 30 September.',
      data: { route: 'Payment' },
      triggerDate: PAYMENT_REMINDER_DATE,
    });
  } else {
    await cancelNotification(NOTIFICATION_IDS.PAYMENT_REMINDER);
  }

  // C. Daily journey reminder — gated on journey_updated push preference
  if (
    canDeliver &&
    preferences.journey_updated.push &&
    isFuture(DAILY_REMINDER_DATE)
  ) {
    await scheduleNotification({
      identifier: NOTIFICATION_IDS.DAILY_REMINDER,
      title: 'Your day in Kyoto',
      body: 'Your private transfer departs from Aman Kyoto at 6:30 AM.',
      data: { route: 'DayDetail', dayId: 'day-18-oct' },
      triggerDate: DAILY_REMINDER_DATE,
    });
  } else {
    await cancelNotification(NOTIFICATION_IDS.DAILY_REMINDER);
  }

  // D. Document available — gated on document_added push preference
  if (
    canDeliver &&
    preferences.document_added.push &&
    isFuture(DOCUMENT_AVAILABLE_DATE)
  ) {
    await scheduleNotification({
      identifier: NOTIFICATION_IDS.DOCUMENT_SHINKANSEN,
      title: 'Travel document ready',
      body: 'Your Tokyo → Kyoto Shinkansen tickets are available offline.',
      data: { route: 'DocumentDetail', documentId: 'doc-shinkansen' },
      triggerDate: DOCUMENT_AVAILABLE_DATE,
    });
  } else {
    await cancelNotification(NOTIFICATION_IDS.DOCUMENT_SHINKANSEN);
  }
}

/** Cancel every MERIDIAN-managed scheduled notification. Used on demo reset. */
export async function cancelAllMeridianNotifications(): Promise<void> {
  await Promise.all(
    Object.values(NOTIFICATION_IDS).map((id) => cancelNotification(id)),
  );
}
