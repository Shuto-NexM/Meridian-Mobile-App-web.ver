import { TravelDocument } from './types';
import { RailDocumentDetail, DocumentDetailIndex } from './detailTypes';

import { JAPAN_JOURNEY_ID as JOURNEY_ID } from '../journey/demoData';

export const TRAVEL_BOOK: TravelDocument = {
  id: 'doc-travel-book',
  type: 'travel_book',
  title: 'Japan in Autumn',
  subtitle: '14–25 October 2026 · 12 nights',
  journeyId: JOURNEY_ID,
  status: 'available',
  isOffline: true,
  isCurrent: false,
  updatedAt: 'Updated 14 October',
  originalFileReference: null,
};

export const ESSENTIAL_DOCUMENTS: TravelDocument[] = [
  {
    id: 'doc-flight-itinerary',
    type: 'flight',
    title: 'Flight itinerary',
    subtitle: 'Japan Airlines',
    journeyId: JOURNEY_ID,
    status: 'available',
    isOffline: true,
    isCurrent: false,
    updatedAt: null,
    originalFileReference: null,
  },
  {
    id: 'doc-shinkansen',
    type: 'rail',
    title: 'Tokyo → Kyoto',
    subtitle: 'Shinkansen tickets',
    journeyId: JOURNEY_ID,
    status: 'available',
    isOffline: true,
    isCurrent: false,
    updatedAt: null,
    originalFileReference: null,
  },
  {
    id: 'doc-aman-kyoto',
    type: 'stay',
    title: 'Aman Kyoto',
    subtitle: 'Hotel confirmation',
    journeyId: JOURNEY_ID,
    status: 'available',
    isOffline: true,
    isCurrent: true,
    updatedAt: null,
    originalFileReference: null,
  },
  {
    id: 'doc-insurance',
    type: 'insurance',
    title: 'Travel insurance',
    subtitle: 'Policy document',
    journeyId: JOURNEY_ID,
    status: 'available',
    isOffline: false,
    isCurrent: false,
    updatedAt: null,
    originalFileReference: null,
  },
  {
    id: 'doc-passport',
    type: 'identity',
    title: 'Passport copy',
    subtitle: 'Emily Williams',
    journeyId: JOURNEY_ID,
    status: 'available',
    isOffline: false,
    isCurrent: false,
    updatedAt: null,
    originalFileReference: null,
  },
  {
    id: 'doc-invoice',
    type: 'invoice',
    title: 'Invoice MRD-2026-1048',
    subtitle: 'Final journey balance',
    journeyId: JOURNEY_ID,
    status: 'available',
    isOffline: true,
    isCurrent: false,
    updatedAt: null,
    originalFileReference: null,
  },
];

export const RECEIPT_DOCUMENT: TravelDocument = {
  id: 'doc-receipt',
  type: 'receipt',
  title: 'Payment receipt',
  subtitle: 'MER-JPN-2026-003',
  journeyId: JOURNEY_ID,
  status: 'available',
  isOffline: true,
  isCurrent: false,
  updatedAt: null,
  originalFileReference: null,
};

export const DOCUMENT_INDEX: Record<string, TravelDocument> = {
  [TRAVEL_BOOK.id]: TRAVEL_BOOK,
  ...Object.fromEntries(ESSENTIAL_DOCUMENTS.map((d) => [d.id, d])),
  [RECEIPT_DOCUMENT.id]: RECEIPT_DOCUMENT,
};

// ─── Structured document detail data ─────────────────────────────────────────

export const SHINKANSEN_DETAIL: RailDocumentDetail = {
  type: 'rail',
  documentId: 'doc-shinkansen',
  title: 'Tokyo → Kyoto',
  subtitle: 'Shinkansen tickets',
  dateLabel: '17 OCTOBER',
  departureTime: '09:03',
  departureStation: 'Tokyo Station',
  arrivalTime: '11:14',
  arrivalStation: 'Kyoto Station',
  serviceName: 'NOZOMI 215',
  duration: '2h 11m',
  trainNumber: 'Nozomi 215',
  car: '8',
  seat: '6A',
  passenger: 'Emily Williams',
  isOffline: true,
  addedAt: 'Added 2 October',
  originalFileReference: null,
  relatedDayId: 'day-17-oct',
  relatedDayLabel: '17 October · Tokyo → Kyoto',
  departureLocationQuery: 'Tokyo Station, Tokyo, Japan',
  calendar: {
    title: 'Tokyo to Kyoto — Nozomi 215',
    startISO: '2026-10-17T09:03:00',
    endISO: '2026-10-17T11:14:00',
    timezone: 'Asia/Tokyo',
    location: 'Tokyo Station → Kyoto Station',
    notes: 'Car 8 · Seat 6A',
  },
};

export const DOCUMENT_DETAIL_INDEX: DocumentDetailIndex = {
  [SHINKANSEN_DETAIL.documentId]: SHINKANSEN_DETAIL,
};
