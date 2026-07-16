import { NotificationPreference, NotificationPreferenceId, NotificationPreferences } from './preferenceTypes';

const PREFERENCE_DEFINITIONS: NotificationPreference[] = [
  {
    id: 'new_concierge_message',
    title: 'New concierge message',
    description: 'When Sofia sends you a message',
    push: true,
    email: true,
    inApp: true,
  },
  {
    id: 'journey_updated',
    title: 'Journey updated',
    description: 'When your itinerary or proposal changes',
    push: true,
    email: true,
    inApp: true,
  },
  {
    id: 'document_added',
    title: 'Document added',
    description: 'When a new travel document is shared',
    push: false,
    email: false,
    inApp: true,
  },
  {
    id: 'payment_due',
    title: 'Payment due',
    description: 'Reminders before payment dates',
    push: true,
    email: true,
    inApp: true,
  },
  {
    id: 'journey_status_changed',
    title: 'Journey status changed',
    description: 'When your journey is approved, confirmed or updated',
    push: true,
    email: true,
    inApp: true,
  },
];

export const PREFERENCE_ORDER: NotificationPreferenceId[] = PREFERENCE_DEFINITIONS.map((p) => p.id);

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences =
  Object.fromEntries(PREFERENCE_DEFINITIONS.map((p) => [p.id, p])) as NotificationPreferences;
