export type DocumentType =
  | 'travel_book'
  | 'flight'
  | 'rail'
  | 'stay'
  | 'insurance'
  | 'identity'
  | 'invoice'
  | 'receipt'
  | 'other';

export type DocumentStatus = 'available' | 'pending' | 'expired';

export interface TravelDocument {
  id: string;
  type: DocumentType;
  title: string;
  subtitle: string | null;
  journeyId: string;
  status: DocumentStatus;
  isOffline: boolean;
  isCurrent: boolean;        // e.g. current stay
  updatedAt: string | null;  // human-readable label, e.g. 'Updated 14 October'
  originalFileReference: string | null;
}
