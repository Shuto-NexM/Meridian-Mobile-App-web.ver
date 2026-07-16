import { AppNotification } from './types';

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  // ── TODAY ───────────────────────────────────────────────────────────────────
  {
    id: 'notif-journey-update',
    type: 'journey_update',
    typeLabel: 'Journey update',
    title: 'Morning programme revised',
    body: 'Your Kyoto morning has been updated. Nanzen-ji now replaces the previous temple visit.',
    timestamp: '2 hours ago',
    isRead: false,
    targetType: 'day_detail',
    targetId: 'day-18-oct',
  },
  {
    id: 'notif-sofia-message',
    type: 'concierge_message',
    typeLabel: 'Message',
    title: 'Sofia Laurent',
    body: "I've updated your final afternoon in Kyoto and added the private ceramics visit we discussed.",
    timestamp: '4 hours ago',
    isRead: false,
    targetType: 'messages',
    targetId: null,
  },
  {
    id: 'notif-shinkansen',
    type: 'document_added',
    typeLabel: 'Document',
    title: 'Shinkansen tickets available',
    body: 'Your Tokyo → Kyoto Shinkansen tickets are now available offline.',
    timestamp: '8 hours ago',
    isRead: true,
    targetType: 'document_detail',
    targetId: 'doc-shinkansen',
  },

  // ── EARLIER ─────────────────────────────────────────────────────────────────
  {
    id: 'notif-payment',
    type: 'payment_update',
    typeLabel: 'Payment',
    title: 'Final balance received',
    body: 'Your final journey balance has been received. All payments are complete.',
    timestamp: '12 October',
    isRead: true,
    targetType: 'payment',
    targetId: null,
  },
  {
    id: 'notif-journey-confirmed',
    type: 'journey_status',
    typeLabel: 'Journey',
    title: 'Japan in Autumn confirmed',
    body: 'Your journey is confirmed and ready for departure. Your Travel Book is available in Documents.',
    timestamp: '8 October',
    isRead: true,
    targetType: 'journey',
    targetId: null,
  },
];

// IDs of notifications in the TODAY group
export const TODAY_NOTIFICATION_IDS = new Set([
  'notif-journey-update',
  'notif-sofia-message',
  'notif-shinkansen',
]);
