import { Message } from '../messages/types';
import { RequestCategory } from './types';

export interface RequestSubmission {
  category: RequestCategory;
  text: string;
}

// Service boundary for submitting a concierge request.
// Currently inserts into the local conversation state.
// Replace the return value consumer with an authenticated API call when the backend is ready.
export function buildRequestMessage(submission: RequestSubmission): Message {
  return {
    id: `req-${Date.now()}`,
    sender: 'traveller',
    text: submission.text,
    timestamp: new Date(),
    showTimestampBefore: false,
    timestampLabel: null,
    type: 'request',
    requestCategory: submission.category.id,
  };
}
