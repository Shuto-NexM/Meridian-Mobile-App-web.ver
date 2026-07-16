export type MessageSender = 'concierge' | 'traveller';
export type MessageType = 'message' | 'request';

export interface Message {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: Date;
  showTimestampBefore: boolean;
  timestampLabel: string | null;
  // Optional: distinguishes a structured concierge request from a normal message
  type?: MessageType;
  requestCategory?: string; // e.g. 'dining', 'transport'
}

// Context passed when Messages is opened from a booking action
export interface ConversationContext {
  bookingId: string;
  sofiaContext: string;
  mode: 'message' | 'change_request';
}
