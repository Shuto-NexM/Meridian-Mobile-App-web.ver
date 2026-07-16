import { NotificationPreferences } from '../notifications/preferenceTypes';
import { MessageType } from '../messages/types';
import { PersistedPaymentState } from '../payment/types';

export { PersistedPaymentState };

export const STORAGE_SCHEMA_VERSION = 1 as const;

// Serialised form of a traveller-sent message for persistence.
// Only user-authored messages are stored; INITIAL_MESSAGES are bundled static data.
export interface PersistedMessage {
  id: string;
  text: string;
  timestampISO: string;
  type?: MessageType;
  requestCategory?: string;
}

export interface PersistedState {
  storageVersion: typeof STORAGE_SCHEMA_VERSION;
  // IDs of notifications the user has read
  notificationReadIds: string[];
  // User's saved notification channel preferences
  notificationPreferences: NotificationPreferences;
  // Traveller messages appended by the user during the session
  userMessages: PersistedMessage[];
  // Payment state — intentionally persisted; sign-out does NOT reset this
  paymentState: PersistedPaymentState;
}
