import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { DocumentDetailContent, RailDocumentDetail, isRailDetail } from '../documents/detailTypes';

export type DocumentDetailNavigationRoute = 'Back' | 'DayDetail' | 'DocumentViewer';

interface DocumentDetailScreenProps {
  content: DocumentDetailContent;
  onNavigate: (
    route: DocumentDetailNavigationRoute,
    params?: { dayId?: string; documentId?: string },
  ) => void;
}

export function DocumentDetailScreen({ content, onNavigate }: DocumentDetailScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Back navigation ─────────────────────────────── */}
      <Pressable
        onPress={() => onNavigate('Back')}
        accessibilityLabel="Back to Documents"
        accessibilityRole="button"
        hitSlop={12}
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>← Documents</Text>
      </Pressable>

      <View style={styles.headerDivider} />

      {/* ── Type-specific content ────────────────────────── */}
      {isRailDetail(content) ? (
        <RailContent data={content} onNavigate={onNavigate} />
      ) : (
        <View style={styles.unsupportedBlock}>
          <Text style={styles.unsupportedText}>
            This document type cannot be displayed here.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

// ─── Rail document content ────────────────────────────────────────────────────

interface RailContentProps {
  data: RailDocumentDetail;
  onNavigate: DocumentDetailScreenProps['onNavigate'];
}

function RailContent({ data, onNavigate }: RailContentProps) {
  function handleViewOriginal() {
    if (data.originalFileReference) {
      Linking.openURL(data.originalFileReference).catch(() => {
        Alert.alert('Unable to open document', 'The original file could not be opened.');
      });
    } else {
      // Navigate to DocumentViewer placeholder — will receive a real URL when backend is connected
      onNavigate('DocumentViewer', { documentId: data.documentId });
    }
  }

  function handleViewDeparture() {
    const query = encodeURIComponent(data.departureLocationQuery);
    const url =
      Platform.OS === 'ios'
        ? `maps:0,0?q=${query}`
        : `https://maps.google.com/?q=${query}`;
    Linking.canOpenURL(url).then((supported) => {
      Linking.openURL(supported ? url : `https://maps.google.com/?q=${query}`);
    });
  }

  function handleAddToCalendar() {
    // TODO: Replace with expo-calendar native integration when added to the project.
    // See BookingDetailScreen for the matching implementation pattern.
    const { startISO, endISO, timezone, title, location, notes } = data.calendar;

    function toUtcString(localISO: string): string {
      const d = new Date(localISO + '+09:00');
      return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    }

    const startUtc = toUtcString(startISO);
    const endUtc = toUtcString(endISO);

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${startUtc}/${endUtc}`,
      details: notes,
      location,
      ctz: timezone,
    });
    const url = `https://www.google.com/calendar/render?${params.toString()}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Unable to open calendar', 'Please add this event to your calendar manually.');
    });
  }

  return (
    <>
      {/* ── Header ──────────────────────────────────────── */}
      <View style={styles.docHeader}>
        <Text style={styles.docTypeLabel}>RAIL</Text>
        <Text style={styles.docTitle}>{data.title}</Text>
        <Text style={styles.docSubtitle}>{data.subtitle}</Text>
        <Text style={styles.docDate}>{data.dateLabel}</Text>
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Route summary ────────────────────────────────── */}
      <View
        style={styles.routeBlock}
        accessibilityLabel={`Departure ${data.departureTime} from ${data.departureStation}. ${data.serviceName}. Journey ${data.duration}. Arrival ${data.arrivalTime} at ${data.arrivalStation}.`}
        accessible
      >
        {/* Departure */}
        <View style={styles.routeEndpoint}>
          <Text style={styles.routeEndpointLabel}>DEPARTURE</Text>
          <Text style={styles.routeTime}>{data.departureTime}</Text>
          <Text style={styles.routeStation}>{data.departureStation}</Text>
        </View>

        {/* Service connector */}
        <View style={styles.routeConnector}>
          <View style={styles.routeLine} />
          <Text style={styles.routeServiceName}>{data.serviceName}</Text>
          <Text style={styles.routeDuration}>{data.duration}</Text>
          <View style={styles.routeLine} />
        </View>

        {/* Arrival */}
        <View style={styles.routeEndpoint}>
          <Text style={styles.routeEndpointLabel}>ARRIVAL</Text>
          <Text style={styles.routeTime}>{data.arrivalTime}</Text>
          <Text style={styles.routeStation}>{data.arrivalStation}</Text>
        </View>
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Train / Car / Seat ───────────────────────────── */}
      <View style={styles.detailRow} accessibilityLabel={`Train ${data.trainNumber}, Car ${data.car}, Seat ${data.seat}`} accessible>
        <View style={styles.detailCell}>
          <Text style={styles.detailCellLabel}>TRAIN</Text>
          <Text style={styles.detailCellValue}>{data.trainNumber}</Text>
        </View>
        <View style={styles.detailCellDivider} />
        <View style={styles.detailCell}>
          <Text style={styles.detailCellLabel}>CAR</Text>
          <Text style={styles.detailCellValue}>{data.car}</Text>
        </View>
        <View style={styles.detailCellDivider} />
        <View style={styles.detailCell}>
          <Text style={styles.detailCellLabel}>SEAT</Text>
          <Text style={styles.detailCellValue}>{data.seat}</Text>
        </View>
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Passenger & offline state ────────────────────── */}
      <View style={styles.metaBlock}>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>PASSENGER</Text>
          <Text style={styles.metaValue}>{data.passenger}</Text>
        </View>

        {data.isOffline && (
          <View style={styles.offlineRow}>
            <Text style={styles.offlineText} accessibilityLabel="Available offline">
              Available offline
            </Text>
            <Text style={styles.addedAt}>{data.addedAt}</Text>
          </View>
        )}
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Actions ─────────────────────────────────────── */}
      <View style={styles.actionsBlock}>
        <ActionRow
          label="View original ticket"
          onPress={handleViewOriginal}
          accessibilityLabel="View original ticket document"
        />
        <View style={styles.actionDivider} />
        <ActionRow
          label="View departure location"
          onPress={handleViewDeparture}
          accessibilityLabel="View Tokyo Station on map"
        />
        <View style={styles.actionDivider} />
        <ActionRow
          label="Add to calendar"
          onPress={handleAddToCalendar}
          accessibilityLabel="Add Tokyo to Kyoto journey to calendar"
        />
      </View>

      <View style={styles.sectionDivider} />

      {/* ── Related journey ──────────────────────────────── */}
      <View style={styles.relatedBlock}>
        <Text style={styles.relatedLabel}>RELATED TO</Text>
        <Pressable
          onPress={() => onNavigate('DayDetail', { dayId: data.relatedDayId })}
          accessibilityLabel={`View day: ${data.relatedDayLabel}`}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => [styles.relatedRow, pressed && styles.pressed]}
        >
          <Text style={styles.relatedDayText}>{data.relatedDayLabel}</Text>
          <Text style={styles.relatedAction}>View day →</Text>
        </Pressable>
      </View>
    </>
  );
}

// ─── Shared action row ───────────────────────────────────────────────────────

interface ActionRowProps {
  label: string;
  onPress: () => void;
  accessibilityLabel: string;
}

function ActionRow({ label, onPress, accessibilityLabel }: ActionRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={8}
      style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
    >
      <Text style={styles.actionText}>{label}</Text>
      <ChevronIcon />
    </Pressable>
  );
}

// ─── Icon ────────────────────────────────────────────────────────────────────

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

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  typeLabel: '#A89278',
  docDate: '#7A6958',
  routeLabel: '#A89278',
  routeStation: '#5A4A3A',
  routeService: '#A89278',
  routeDuration: '#7A6958',
  routeLine: '#D9CEBC',
  detailLabel: '#A89278',
  metaLabel: '#A89278',
  metaValue: '#5A4A3A',
  offlineText: '#7A6958',
  addedAt: '#9A8878',
  actionText: '#2A1E14',
  relatedLabel: '#A89278',
  relatedDay: '#2A1E14',
  relatedAction: '#A8895C',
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

  // Back nav
  backRow: {
    alignSelf: 'flex-start',
    marginBottom: 14,
  },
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

  // Document header
  docHeader: {
    marginBottom: 20,
  },
  docTypeLabel: {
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
    marginBottom: 3,
  },
  docSubtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.inkMuted,
    lineHeight: 18,
    marginBottom: 8,
  },
  docDate: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.1 * 10,
    textTransform: 'uppercase',
    color: p.docDate,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 20,
  },

  // Route block
  routeBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 0,
  },
  routeEndpoint: {
    flex: 1,
  },
  routeEndpointLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.routeLabel,
    marginBottom: 6,
  },
  routeTime: {
    fontFamily: fontFamilies.serif,
    fontSize: 32,
    color: colors.ink,
    lineHeight: 36,
    marginBottom: 4,
  },
  routeStation: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.routeStation,
    lineHeight: 17,
  },
  routeConnector: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
    paddingHorizontal: 10,
    gap: 4,
    flexShrink: 0,
  },
  routeLine: {
    width: 1,
    height: 16,
    backgroundColor: p.routeLine,
  },
  routeServiceName: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.1 * 8,
    textTransform: 'uppercase',
    color: p.routeService,
    textAlign: 'center',
  },
  routeDuration: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: p.routeDuration,
    textAlign: 'center',
  },

  // Train / Car / Seat row
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  detailCell: {
    flex: 1,
    paddingRight: 8,
  },
  detailCellLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.detailLabel,
    marginBottom: 5,
  },
  detailCellValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 20,
  },
  detailCellDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.divider,
    marginHorizontal: 14,
    alignSelf: 'center',
  },

  // Passenger / offline
  metaBlock: {
    gap: 12,
  },
  metaRow: {
    gap: 5,
  },
  metaLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.metaLabel,
  },
  metaValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: p.metaValue,
    lineHeight: 19,
  },
  offlineRow: {
    gap: 2,
  },
  offlineText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: p.offlineText,
  },
  addedAt: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.addedAt,
  },

  // Actions
  actionsBlock: {
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  actionText: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: p.actionText,
  },
  actionDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  // Related journey
  relatedBlock: {
    gap: 8,
  },
  relatedLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: p.relatedLabel,
  },
  relatedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  relatedDayText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: p.relatedDay,
    flex: 1,
  },
  relatedAction: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.relatedAction,
    letterSpacing: 0.01 * 12,
  },

  unsupportedBlock: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  unsupportedText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.inkFaint,
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.55,
  },
});
