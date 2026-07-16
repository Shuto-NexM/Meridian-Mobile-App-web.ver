import { Message } from './types';

const DATE = '2026-10-18';

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 'm1',
    sender: 'concierge',
    text: 'Good morning, Emily. Your car will be waiting at the Aman Kyoto main entrance at 6:30.',
    timestamp: new Date(`${DATE}T06:02:00`),
    showTimestampBefore: true,
    timestampLabel: 'Today · 6:02 AM',
  },
  {
    id: 'm2',
    sender: 'concierge',
    text: 'I have also confirmed your private visit to Nanzen-ji for 7:00.',
    timestamp: new Date(`${DATE}T06:02:00`),
    showTimestampBefore: false,
    timestampLabel: null,
  },
  {
    id: 'm3',
    sender: 'traveller',
    text: 'Perfect, thank you.',
    timestamp: new Date(`${DATE}T06:03:00`),
    showTimestampBefore: false,
    timestampLabel: null,
  },
  {
    id: 'm4',
    sender: 'concierge',
    text: 'Of course. The temple grounds may still be damp from the overnight rain, so comfortable shoes would be best.',
    timestamp: new Date(`${DATE}T06:03:00`),
    showTimestampBefore: false,
    timestampLabel: null,
  },
  {
    id: 'm5',
    sender: 'concierge',
    text: "Your ceramics session this afternoon is confirmed. The studio is a short walk from Higashiyama — I've added the details to your Travel Book.",
    timestamp: new Date(`${DATE}T14:30:00`),
    showTimestampBefore: true,
    timestampLabel: '2:30 PM',
  },
  {
    id: 'm6',
    sender: 'traveller',
    text: 'Looking forward to it.',
    timestamp: new Date(`${DATE}T14:31:00`),
    showTimestampBefore: false,
    timestampLabel: null,
  },
];
