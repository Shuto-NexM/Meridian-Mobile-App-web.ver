import { DocumentType } from './types';

// Shared calendar fields reused across document types
export interface DocumentCalendar {
  title: string;
  startISO: string;   // local time, no tz offset
  endISO: string;
  timezone: string;   // IANA tz, e.g. 'Asia/Tokyo'
  location: string;
  notes: string;
}

// Structured detail for a rail document
export interface RailDocumentDetail {
  type: 'rail';
  documentId: string;
  title: string;              // e.g. 'Tokyo → Kyoto'
  subtitle: string;           // e.g. 'Shinkansen tickets'
  dateLabel: string;          // e.g. '17 OCTOBER'
  departureTime: string;      // e.g. '09:03'
  departureStation: string;   // e.g. 'Tokyo Station'
  arrivalTime: string;        // e.g. '11:14'
  arrivalStation: string;     // e.g. 'Kyoto Station'
  serviceName: string;        // e.g. 'NOZOMI 215' (displayed uppercase)
  duration: string;           // e.g. '2h 11m'
  trainNumber: string;        // e.g. 'Nozomi 215'
  car: string;
  seat: string;
  passenger: string;
  isOffline: boolean;
  addedAt: string;            // e.g. 'Added 2 October'
  originalFileReference: string | null;
  relatedDayId: string;
  relatedDayLabel: string;    // e.g. '17 October · Tokyo → Kyoto'
  departureLocationQuery: string;
  calendar: DocumentCalendar;
}

// Union — extend with FlightDocumentDetail | StayDocumentDetail etc. as screens are approved
export type DocumentDetailContent = RailDocumentDetail;

export function isRailDetail(d: DocumentDetailContent): d is RailDocumentDetail {
  return d.type === 'rail';
}

// Index type for looking up detail data by documentId
export type DocumentDetailIndex = Record<string, DocumentDetailContent>;

// Shared document type label map (reusable across screens)
export const DOC_TYPE_LABEL: Record<DocumentType, string> = {
  travel_book: 'TRAVEL BOOK',
  flight: 'FLIGHT',
  rail: 'RAIL',
  stay: 'STAY',
  insurance: 'INSURANCE',
  identity: 'IDENTITY',
  invoice: 'INVOICE',
  receipt: 'RECEIPT',
  other: 'DOCUMENT',
};
