export type NotificationPreferenceId =
  | 'new_concierge_message'
  | 'journey_updated'
  | 'document_added'
  | 'payment_due'
  | 'journey_status_changed';

export interface NotificationPreference {
  id: NotificationPreferenceId;
  title: string;
  description: string;
  push: boolean;
  email: boolean;
  inApp: boolean;
}

export type NotificationPreferences = Record<NotificationPreferenceId, NotificationPreference>;

// Partial update applied to a single preference
export interface PreferenceChannelUpdate {
  id: NotificationPreferenceId;
  channel: 'push' | 'email' | 'inApp';
  value: boolean;
}
