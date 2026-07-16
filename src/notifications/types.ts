export type NotificationType =
  | 'journey_update'
  | 'concierge_message'
  | 'document_added'
  | 'payment_update'
  | 'journey_status';

export type NotificationTargetType =
  | 'day_detail'
  | 'messages'
  | 'document_detail'
  | 'journey'
  | 'payment'
  | null;

export interface AppNotification {
  id: string;
  type: NotificationType;
  typeLabel: string;       // display label e.g. 'Journey update'
  title: string;
  body: string;
  timestamp: string;       // display label e.g. '2 hours ago' or '12 October'
  isRead: boolean;
  targetType: NotificationTargetType;
  targetId: string | null; // dayId, documentId, etc.
}

export type NotificationGroup = 'today' | 'earlier';
