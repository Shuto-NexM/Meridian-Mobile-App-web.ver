import { DEFAULT_NOTIFICATION_PREFERENCES } from '../notifications/preferenceData';
import { PersistedState, STORAGE_SCHEMA_VERSION } from './types';
import { getDefaultPaymentState } from '../payment/paymentService';

// Notification IDs that are already read in the bundled demo state.
// Derived from src/notifications/demoData.ts initial isRead values.
const INITIALLY_READ_IDS = ['notif-shinkansen', 'notif-payment', 'notif-journey-confirmed'];

export const DEFAULT_PERSISTED_STATE: PersistedState = {
  storageVersion: STORAGE_SCHEMA_VERSION,
  notificationReadIds: INITIALLY_READ_IDS,
  notificationPreferences: DEFAULT_NOTIFICATION_PREFERENCES,
  userMessages: [],
  paymentState: getDefaultPaymentState(),
};
