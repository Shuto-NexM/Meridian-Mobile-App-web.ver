// ─── MERIDIAN Document Viewer ─────────────────────────────────────────────────
//
// In-app offline document viewer. Renders structured ViewerDocument content
// without any network dependency. All displayed content is bundled locally.
// ─────────────────────────────────────────────────────────────────────────────

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies, spacing } from '../tokens';
import { getViewerDocument } from '../documents/documentService';
import { ViewerDocument, ViewerSection } from '../documents/viewerData';

// ─── Props ────────────────────────────────────────────────────────────────────

interface DocumentViewerScreenProps {
  documentId: string;
  onBack: () => void;
}

// ─── Screen ──────────────────────────────────────────────────────────────────

export function DocumentViewerScreen({ documentId, onBack }: DocumentViewerScreenProps) {
  const insets = useSafeAreaInsets();
  const doc = getViewerDocument(documentId);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 24) + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Back ──────────────────────────────────────────── */}
      <Pressable
        onPress={onBack}
        accessibilityLabel="Back to documents"
        accessibilityRole="button"
        hitSlop={12}
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>← Documents</Text>
      </Pressable>

      <View style={styles.headerDivider} />

      {doc ? <DocumentContent doc={doc} /> : <UnavailableFallback />}
    </ScrollView>
  );
}

// ─── Document content ─────────────────────────────────────────────────────────

function DocumentContent({ doc }: { doc: ViewerDocument }) {
  return (
    <>
      {/* ── Document header ───────────────────────────────── */}
      <View style={styles.docHeader}>
        <Text style={styles.typeLabel}>{doc.typeLabel}</Text>
        <Text style={styles.docTitle}>{doc.title}</Text>
        {doc.subtitle ? (
          <Text style={styles.docSubtitle}>{doc.subtitle}</Text>
        ) : null}
        {doc.dateLabel ? (
          <Text style={styles.docDate}>{doc.dateLabel}</Text>
        ) : null}
        {doc.reference ? (
          <Text style={styles.docReference}>{doc.reference}</Text>
        ) : null}
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Sections ──────────────────────────────────────── */}
      {doc.sections.map((section, index) => (
        <SectionRenderer key={index} section={section} />
      ))}

      {/* ── Footer ────────────────────────────────────────── */}
      {doc.footerNote ? (
        <>
          <View style={styles.footerDivider} />
          <Text style={styles.footerNote}>{doc.footerNote}</Text>
        </>
      ) : null}
    </>
  );
}

// ─── Section renderer ─────────────────────────────────────────────────────────

function SectionRenderer({ section }: { section: ViewerSection }) {
  switch (section.type) {
    case 'divider':
      return <View style={styles.sectionDivider} />;

    case 'section_header':
      return (
        <Text style={styles.sectionHeader}>{section.title}</Text>
      );

    case 'field':
      return (
        <View style={styles.fieldBlock}>
          <Text style={styles.fieldLabel}>{section.label}</Text>
          <Text style={styles.fieldValue}>{section.value}</Text>
        </View>
      );

    case 'field_row':
      return (
        <View style={styles.fieldRow}>
          {section.fields.map((f, i) => (
            <React.Fragment key={i}>
              <View style={styles.fieldRowCell}>
                <Text style={styles.fieldLabel}>{f.label}</Text>
                <Text style={styles.fieldRowValue}>{f.value}</Text>
              </View>
              {i < section.fields.length - 1 && (
                <View style={styles.fieldRowDivider} />
              )}
            </React.Fragment>
          ))}
        </View>
      );

    case 'body':
      return (
        <Text style={styles.bodyText}>{section.text}</Text>
      );

    default:
      return null;
  }
}

// ─── Unavailable fallback ─────────────────────────────────────────────────────

function UnavailableFallback() {
  return (
    <View style={styles.fallbackBlock}>
      <Text style={styles.fallbackTitle}>Document unavailable</Text>
      <Text style={styles.fallbackBody}>
        This document is not available on this device.
      </Text>
    </View>
  );
}

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  typeLabel:      '#A89278',
  docDate:        '#7A6958',
  docReference:   '#9A8878',
  sectionHeader:  '#7A6958',
  fieldLabel:     '#A89278',
  fieldValue:     '#2A1E14',
  fieldRowValue:  '#2A1E14',
  bodyText:       '#4A3A2E',
  footerNote:     '#9A8878',
  fallbackTitle:  '#5A4A3A',
  fallbackBody:   '#8A7A6A',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
  },

  // Back
  backRow: { alignSelf: 'flex-start', marginBottom: 14 },
  backText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    letterSpacing: 0.01 * 12,
  },
  headerDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 20,
  },
  pressed: { opacity: 0.55 },

  // Document header
  docHeader: { marginBottom: 4 },
  typeLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.typeLabel,
    marginBottom: 8,
  },
  docTitle: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 26,
    color: colors.ink,
    lineHeight: 32,
    marginBottom: 4,
  },
  docSubtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    lineHeight: 17,
    marginBottom: 6,
  },
  docDate: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.12 * 9,
    textTransform: 'uppercase',
    color: p.docDate,
    marginTop: 2,
    marginBottom: 4,
  },
  docReference: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.docReference,
    letterSpacing: 0.02 * 10,
    marginTop: 2,
  },

  // Sections
  sectionDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 18,
  },
  sectionHeader: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.sectionHeader,
    marginBottom: 14,
    marginTop: 2,
  },

  // Field
  fieldBlock: { marginBottom: 14 },
  fieldLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.fieldLabel,
    marginBottom: 4,
  },
  fieldValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: p.fieldValue,
    lineHeight: 19,
  },

  // Field row (side by side)
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  fieldRowCell: { flex: 1 },
  fieldRowDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.divider,
    marginHorizontal: 12,
    alignSelf: 'center',
  },
  fieldRowValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '400',
    color: p.fieldRowValue,
    lineHeight: 21,
  },

  // Body text
  bodyText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: p.bodyText,
    lineHeight: 20,
    marginBottom: 14,
  },

  // Footer
  footerDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginTop: 8,
    marginBottom: 16,
  },
  footerNote: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.footerNote,
    lineHeight: 15,
    letterSpacing: 0.01 * 10,
  },

  // Unavailable fallback
  fallbackBlock: {
    paddingTop: 40,
    gap: 10,
  },
  fallbackTitle: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    color: p.fallbackTitle,
    lineHeight: 24,
  },
  fallbackBody: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: p.fallbackBody,
    lineHeight: 19,
  },
});
