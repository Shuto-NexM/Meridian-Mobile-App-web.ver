// ─── MERIDIAN Document Service ────────────────────────────────────────────────
//
// Clean boundary for opening documents in the app.
// Currently serves bundled in-app content from viewerData.ts.
//
// Future extension path:
//   1. Add remoteUrl + localUri + isDownloaded fields to TravelDocument
//   2. On first open, download remoteUrl to expo-file-system localUri
//   3. openDocument() checks localUri first, then falls back to bundled content
//   4. A background sync process can pre-download documents after sign-in
//
// The rest of the app only calls getViewerDocument() — it never touches
// file paths, URIs or AsyncStorage directly.
// ─────────────────────────────────────────────────────────────────────────────

import { ViewerDocument, VIEWER_DOCUMENTS } from './viewerData';

/**
 * Returns bundled viewer content for a document, or null if not available locally.
 * A null result means the document should show the "not available" fallback.
 */
export function getViewerDocument(documentId: string): ViewerDocument | null {
  return VIEWER_DOCUMENTS[documentId] ?? null;
}

/**
 * Returns true if the document has locally-viewable content available.
 * Use this to truthfully set isOffline state on TravelDocument records.
 */
export function isDocumentLocallyAvailable(documentId: string): boolean {
  return documentId in VIEWER_DOCUMENTS;
}
