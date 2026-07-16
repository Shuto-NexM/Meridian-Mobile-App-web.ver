import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { TravelDocument, DocumentType } from '../documents/types';
import { TRAVEL_BOOK, ESSENTIAL_DOCUMENTS } from '../documents/demoData';

export type DocumentsNavigationRoute = 'DocumentDetail' | 'TravelBook' | 'Notifications' | 'Profile';

interface DocumentsScreenProps {
  hasUnreadNotifications?: boolean;
  onNavigate: (route: DocumentsNavigationRoute, params?: { documentId: string }) => void;
  paidDocuments?: TravelDocument[];
}

export function DocumentsScreen({ hasUnreadNotifications, onNavigate, paidDocuments }: DocumentsScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Header ──────────────────────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerTitles}>
            <Text style={styles.eyebrow}>DOCUMENTS</Text>
            <Text style={styles.heading}>Travel documents</Text>
            <Text style={styles.subtitle}>
              Everything you need for your journey, in one place.
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => onNavigate('Notifications')}
              accessibilityLabel="Notifications"
              accessibilityRole="button"
              hitSlop={12}
            >
              <BellWithDot hasUnread={hasUnreadNotifications ?? false} />
            </Pressable>
            <Pressable
              onPress={() => onNavigate('Profile')}
              accessibilityLabel="Profile"
              accessibilityRole="button"
              style={styles.userAvatar}
            >
              <Text style={styles.userAvatarText}>EW</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* ── Travel Book ─────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>TRAVEL BOOK</Text>

        <View style={styles.travelBookBlock}>
          <Text style={styles.travelBookTitle}>{TRAVEL_BOOK.title}</Text>
          <Text style={styles.travelBookMeta}>{TRAVEL_BOOK.subtitle}</Text>
          {TRAVEL_BOOK.updatedAt && (
            <Text style={styles.travelBookUpdated}>{TRAVEL_BOOK.updatedAt}</Text>
          )}
          {TRAVEL_BOOK.isOffline && (
            <Text style={styles.travelBookOffline}>Available offline</Text>
          )}

          <Pressable
            onPress={() => onNavigate('TravelBook', { documentId: TRAVEL_BOOK.id })}
            accessibilityLabel="Open travel book"
            accessibilityRole="button"
            hitSlop={8}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.travelBookAction}>Open travel book →</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.divider} />

      {/* ── Essential Documents ──────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>ESSENTIAL DOCUMENTS</Text>

        <View style={styles.documentList}>
          {ESSENTIAL_DOCUMENTS.map((doc, index) => (
            <React.Fragment key={doc.id}>
              <DocumentRow
                document={doc}
                onPress={() => onNavigate('DocumentDetail', { documentId: doc.id })}
              />
              {index < ESSENTIAL_DOCUMENTS.length - 1 && (
                <View style={styles.rowDivider} />
              )}
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* ── Payment documents (receipt — only when paid) ── */}
      {paidDocuments && paidDocuments.length > 0 && (
        <>
          <View style={styles.divider} />
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>PAYMENT</Text>
            <View style={styles.documentList}>
              {paidDocuments.map((doc, index) => (
                <React.Fragment key={doc.id}>
                  <DocumentRow
                    document={doc}
                    onPress={() => onNavigate('DocumentDetail', { documentId: doc.id })}
                  />
                  {index < paidDocuments.length - 1 && (
                    <View style={styles.rowDivider} />
                  )}
                </React.Fragment>
              ))}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

// ─── Document row ─────────────────────────────────────────────────────────────

const DOC_TYPE_LABEL: Record<DocumentType, string> = {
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

interface DocumentRowProps {
  document: TravelDocument;
  onPress: () => void;
}

function DocumentRow({ document, onPress }: DocumentRowProps) {
  const typeLabel = DOC_TYPE_LABEL[document.type];

  const a11yParts = [
    document.title,
    document.subtitle,
    document.isCurrent ? 'Current stay' : null,
    document.isOffline ? 'Available offline' : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={a11yParts}
      accessibilityRole="button"
      style={({ pressed }) => [styles.docRow, pressed && styles.pressed]}
    >
      <View style={styles.docRowLeft}>
        <Text style={styles.docTypeLabel}>{typeLabel}</Text>

        {document.isCurrent && (
          <Text style={styles.currentStayLabel}>CURRENT STAY</Text>
        )}

        <Text style={styles.docTitle}>{document.title}</Text>
        {document.subtitle && (
          <Text style={styles.docSubtitle}>{document.subtitle}</Text>
        )}
        {document.isOffline && (
          <Text style={styles.offlineLabel}>Offline</Text>
        )}
      </View>

      <ChevronIcon />
    </Pressable>
  );
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function ChevronIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18l6-6-6-6"
        stroke={colors.inkFaint}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BellWithDot({ hasUnread }: { hasUnread: boolean }) {
  return (
    <View style={{ position: 'relative' }}>
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Path
          d="M10 2.5C7.52 2.5 5.5 4.52 5.5 7v4.2L4 13.5h12l-1.5-2.3V7C14.5 4.52 12.48 2.5 10 2.5Z"
          stroke={colors.inkMuted}
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M8.2 13.5c0 1 .8 1.8 1.8 1.8s1.8-.8 1.8-1.8"
          stroke={colors.inkMuted}
          strokeWidth={1.2}
          strokeLinecap="round"
        />
      </Svg>
      {hasUnread && (
        <View style={bellDotStyle} />
      )}
    </View>
  );
}

const bellDotStyle = {
  position: 'absolute' as const,
  top: 0,
  right: -1,
  width: 5,
  height: 5,
  borderRadius: 2.5,
  backgroundColor: colors.gold,
  borderWidth: 1,
  borderColor: colors.screenBg,
};

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  travelBookBg: '#EDE7DB',
  travelBookBorder: '#D9CEBC',
  sectionLabel: '#A89278',
  travelBookUpdated: '#9A8878',
  travelBookOffline: '#7A6958',
  travelBookAction: '#A8895C',
  docTypeLabel: '#A89278',
  currentStayLabel: '#7A6958',
  docSubtitle: '#7A6958',
  offlineLabel: '#9A8878',
  rowDivider: '#E8DDD0',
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

  // Header
  header: {
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerTitles: {
    flex: 1,
    paddingRight: 14,
  },
  eyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.sectionLabel,
    marginBottom: 8,
  },
  heading: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 24,
    color: colors.ink,
    lineHeight: 30,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    lineHeight: 18,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 3,
    flexShrink: 0,
  },
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    color: colors.avatarText,
    letterSpacing: 0.04 * 9,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 20,
  },

  // Section
  section: {
    marginBottom: 28,
  },
  sectionLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.sectionLabel,
    marginBottom: 14,
  },

  // Travel Book
  travelBookBlock: {
    backgroundColor: p.travelBookBg,
    borderWidth: 1,
    borderColor: p.travelBookBorder,
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  travelBookTitle: {
    fontFamily: fontFamilies.serif,
    fontSize: 20,
    color: colors.ink,
    lineHeight: 25,
    marginBottom: 4,
  },
  travelBookMeta: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    lineHeight: 17,
    marginBottom: 10,
  },
  travelBookUpdated: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.travelBookUpdated,
    marginBottom: 2,
  },
  travelBookOffline: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.travelBookOffline,
    marginBottom: 14,
  },
  travelBookAction: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.travelBookAction,
    letterSpacing: 0.01 * 12,
  },

  // Document list
  documentList: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  docRowLeft: {
    flex: 1,
    paddingRight: 12,
  },
  docTypeLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.docTypeLabel,
    marginBottom: 3,
  },
  currentStayLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.12 * 8,
    textTransform: 'uppercase',
    color: p.currentStayLabel,
    marginBottom: 3,
  },
  docTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 19,
    marginBottom: 1,
  },
  docSubtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.docSubtitle,
    lineHeight: 17,
    marginBottom: 2,
  },
  offlineLabel: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.offlineLabel,
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: p.rowDivider,
  },

  pressed: {
    opacity: 0.55,
  },
});
