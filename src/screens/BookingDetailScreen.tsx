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
import { colors, fontFamilies, spacing } from '../tokens';
import { BookingData } from '../booking/types';
import { ConversationContext } from '../messages/types';

export type BookingDetailNavigationRoute = 'Back' | 'Messages' | 'DocumentDetail';

export type BookingDetailMessagesParams = ConversationContext;

interface BookingDetailScreenProps {
  data: BookingData;
  backLabel: string;
  onNavigate: (
    route: BookingDetailNavigationRoute,
    params?: BookingDetailMessagesParams | { documentId: string },
  ) => void;
}

// ─── Unavailable state ────────────────────────────────────────────────────────

export function BookingUnavailableScreen({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.backRow, { paddingTop: 14 }]}>
        <Pressable
          onPress={onBack}
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={12}
          style={styles.backBtn}
        >
          <Text style={styles.backArrow}>←</Text>
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
      </View>
      <View style={styles.unavailableBody}>
        <Text style={styles.unavailableTitle}>Booking details unavailable</Text>
        <Text style={styles.unavailableBody2}>
          This booking record could not be found. Please contact your concierge if you need assistance.
        </Text>
      </View>
    </View>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export function BookingDetailScreen({
  data,
  backLabel,
  onNavigate,
}: BookingDetailScreenProps) {
  const insets = useSafeAreaInsets();

  function handleViewLocation() {
    const query = encodeURIComponent(data.mapsQuery ?? data.meetingPoint ?? data.pickupName ?? '');
    const url =
      Platform.OS === 'ios'
        ? `maps:0,0?q=${query}`
        : `https://maps.google.com/?q=${query}`;
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Linking.openURL(`https://maps.google.com/?q=${query}`);
      }
    });
  }

  function handleAddToCalendar() {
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

  function handleMessageSofia() {
    onNavigate('Messages', {
      bookingId: data.id,
      sofiaContext: data.sofiaContext,
      mode: 'message',
    });
  }

  function handleRequestChange() {
    onNavigate('Messages', {
      bookingId: data.id,
      sofiaContext: data.sofiaContext,
      mode: 'change_request',
    });
  }

  function handleViewTicket() {
    if (data.relatedDocumentId) {
      onNavigate('DocumentDetail', { documentId: data.relatedDocumentId });
    }
  }

  function handleViewConfirmation() {
    if (data.relatedDocumentId) {
      onNavigate('DocumentDetail', { documentId: data.relatedDocumentId });
    }
  }

  const isTransfer = data.type === 'transfer';
  const isRail = data.type === 'rail';
  const isDining = data.type === 'dining';
  const isExperience = data.type === 'experience';
  const isWellness = data.type === 'wellness';
  const isAccommodation = data.type === 'accommodation';

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        bounces
      >
        {/* ── Back header ─────────────────────────────────── */}
        <View style={[styles.backRow, { paddingTop: insets.top + 14 }]}>
          <Pressable
            onPress={() => onNavigate('Back')}
            accessibilityLabel={`Back to ${backLabel}`}
            accessibilityRole="button"
            hitSlop={12}
            style={styles.backBtn}
          >
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backLabel}>{backLabel}</Text>
          </Pressable>
        </View>

        {/* ── Booking identity ────────────────────────────── */}
        <View style={styles.identity}>
          <View style={styles.typeStatusRow}>
            <Text style={styles.bookingType}>
              {data.type.toUpperCase()}
            </Text>
            <Text style={styles.typeDot}> · </Text>
            <Text style={styles.bookingStatus}>
              {data.status.charAt(0).toUpperCase() + data.status.slice(1)}
            </Text>
          </View>

          <Text style={styles.bookingTitle}>{data.title}</Text>

          <Text style={styles.bookingMeta}>
            {data.dateLabel} · {data.timeLabel}
          </Text>

          {data.isNext && data.urgency && (
            <View style={styles.nextRow}>
              <View style={styles.nextBadge}>
                <Text style={styles.nextBadgeText}>NEXT</Text>
              </View>
              <Text style={styles.urgencyText}>{data.urgency}</Text>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        {/* ── TRANSFER: Route ─────────────────────────────── */}
        {isTransfer && (data.pickupName || data.destinationName) && (
          <>
            <View style={styles.routeSection}>
              {data.pickupName && (
                <View style={styles.routeBlock}>
                  <Text style={styles.routeLabel}>
                    PICKUP{data.pickupTime ? ` · ${data.pickupTime}` : ''}
                  </Text>
                  <Text style={styles.routePlace}>{data.pickupName}</Text>
                  {data.pickupDetail && (
                    <Text style={styles.routeDetail}>{data.pickupDetail}</Text>
                  )}
                </View>
              )}
              {data.pickupName && data.destinationName && (
                <View style={styles.routeConnector}>
                  <View style={styles.connectorLine} />
                  {data.estimatedDuration && (
                    <Text style={styles.connectorDuration}>{data.estimatedDuration}</Text>
                  )}
                  <View style={styles.connectorLine} />
                </View>
              )}
              {data.destinationName && (
                <View style={styles.routeBlock}>
                  <Text style={styles.routeLabel}>DESTINATION</Text>
                  <Text style={styles.routePlace}>{data.destinationName}</Text>
                  {data.destinationDetail && (
                    <Text style={styles.routeDetail}>{data.destinationDetail}</Text>
                  )}
                </View>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── RAIL: Route ─────────────────────────────────── */}
        {isRail && (data.railDepartureStation || data.railArrivalStation) && (
          <>
            <View style={styles.routeSection}>
              {data.railDepartureStation && (
                <View style={styles.routeBlock}>
                  <Text style={styles.routeLabel}>DEPARTS · {data.timeLabel}</Text>
                  <Text style={styles.routePlace}>{data.railDepartureStation}</Text>
                  {data.railService && (
                    <Text style={styles.routeDetail}>{data.railService}</Text>
                  )}
                </View>
              )}
              {data.railDepartureStation && data.railArrivalStation && (
                <View style={styles.routeConnector}>
                  <View style={styles.connectorLine} />
                  {data.duration && (
                    <Text style={styles.connectorDuration}>{data.duration}</Text>
                  )}
                  <View style={styles.connectorLine} />
                </View>
              )}
              {data.railArrivalStation && (
                <View style={styles.routeBlock}>
                  <Text style={styles.routeLabel}>
                    ARRIVES{data.railArrivalTime ? ` · ${data.railArrivalTime}` : ''}
                  </Text>
                  <Text style={styles.routePlace}>{data.railArrivalStation}</Text>
                </View>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── RAIL: Seat details ──────────────────────────── */}
        {isRail && (data.railCar || data.railSeat || data.railPassenger) && (
          <>
            <View style={styles.section}>
              <SectionLabel>YOUR SEAT</SectionLabel>
              {data.railCar && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Car</Text>
                  <Text style={styles.detailValue}>{data.railCar}</Text>
                </View>
              )}
              {data.railSeat && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Seat</Text>
                  <Text style={styles.detailValue}>{data.railSeat}</Text>
                </View>
              )}
              {data.railPassenger && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Passenger</Text>
                  <Text style={styles.detailValue}>{data.railPassenger}</Text>
                </View>
              )}
              {data.relatedDocumentId && (
                <Pressable
                  onPress={handleViewTicket}
                  accessibilityLabel="View ticket"
                  accessibilityRole="button"
                  hitSlop={8}
                  style={styles.locationLink}
                >
                  <Text style={styles.locationLinkText}>View ticket</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── DINING: Location ────────────────────────────── */}
        {isDining && data.restaurantAddress && (
          <>
            <View style={styles.section}>
              <SectionLabel>LOCATION</SectionLabel>
              <Text style={styles.meetingPointName}>{data.restaurantAddress}</Text>
              {data.reservationNotes && (
                <Text style={styles.instructionsText}>{data.reservationNotes}</Text>
              )}
              {data.mapsQuery && (
                <Pressable
                  onPress={handleViewLocation}
                  accessibilityLabel="View restaurant location in maps"
                  accessibilityRole="button"
                  hitSlop={8}
                  style={styles.locationLink}
                >
                  <Text style={styles.locationLinkText}>View location</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── DINING: Dress guidance ──────────────────────── */}
        {isDining && data.dressGuidance && (
          <>
            <View style={styles.section}>
              <SectionLabel>DRESS</SectionLabel>
              <Text style={styles.vehicleText}>{data.dressGuidance}</Text>
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── EXPERIENCE / WELLNESS: Meeting point ────────── */}
        {(isExperience || isWellness) && data.meetingPoint && (
          <>
            <View style={styles.section}>
              <SectionLabel>MEETING POINT</SectionLabel>
              <Text style={styles.meetingPointName}>{data.meetingPoint}</Text>
              {data.instructions && (
                <Text style={styles.instructionsText}>{data.instructions}</Text>
              )}
              {data.mapsQuery && (
                <Pressable
                  onPress={handleViewLocation}
                  accessibilityLabel="View meeting point in maps"
                  accessibilityRole="button"
                  hitSlop={8}
                  style={styles.locationLink}
                >
                  <Text style={styles.locationLinkText}>View location</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── EXPERIENCE / WELLNESS: Guide & included ─────── */}
        {(isExperience || isWellness) && (data.guide || data.included || data.duration) && (
          <>
            <View style={styles.section}>
              {data.guide && (
                <>
                  <SectionLabel>GUIDE</SectionLabel>
                  <Text style={[styles.vehicleText, { marginBottom: data.duration || data.included ? 14 : 0 }]}>
                    {data.guide}
                  </Text>
                </>
              )}
              {data.duration && (
                <>
                  <SectionLabel>DURATION</SectionLabel>
                  <Text style={[styles.vehicleText, { marginBottom: data.included ? 14 : 0 }]}>
                    {data.duration}
                  </Text>
                </>
              )}
              {data.included && (
                <>
                  <SectionLabel>INCLUDED</SectionLabel>
                  <Text style={styles.vehicleText}>{data.included}</Text>
                </>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── ACCOMMODATION: Stay details ──────────────────── */}
        {isAccommodation && (
          <>
            <View style={styles.section}>
              <SectionLabel>YOUR STAY</SectionLabel>
              {data.checkInDate && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Check-in</Text>
                  <Text style={styles.detailValue}>{data.checkInDate}</Text>
                </View>
              )}
              {data.checkOutDate && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Check-out</Text>
                  <Text style={styles.detailValue}>{data.checkOutDate}</Text>
                </View>
              )}
              {data.nights != null && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Nights</Text>
                  <Text style={styles.detailValue}>{data.nights}</Text>
                </View>
              )}
              {data.roomType && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Room</Text>
                  <Text style={styles.detailValue}>{data.roomType}</Text>
                </View>
              )}
              {data.relatedDocumentId && (
                <Pressable
                  onPress={handleViewConfirmation}
                  accessibilityLabel="View accommodation confirmation"
                  accessibilityRole="button"
                  hitSlop={8}
                  style={[styles.locationLink, { marginTop: 10 }]}
                >
                  <Text style={styles.locationLinkText}>View confirmation</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── ACCOMMODATION: Location ──────────────────────── */}
        {isAccommodation && data.meetingPoint && (
          <>
            <View style={styles.section}>
              <SectionLabel>ADDRESS</SectionLabel>
              <Text style={styles.meetingPointName}>{data.meetingPoint}</Text>
              {data.arrivalNotes && (
                <Text style={styles.instructionsText}>{data.arrivalNotes}</Text>
              )}
              {data.mapsQuery && (
                <Pressable
                  onPress={handleViewLocation}
                  accessibilityLabel="View location in maps"
                  accessibilityRole="button"
                  hitSlop={8}
                  style={styles.locationLink}
                >
                  <Text style={styles.locationLinkText}>View location</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── TRANSFER: Meeting point ──────────────────────── */}
        {isTransfer && data.meetingPoint && (
          <>
            <View style={styles.section}>
              <SectionLabel>MEETING POINT</SectionLabel>
              <Text style={styles.meetingPointName}>{data.meetingPoint}</Text>
              {data.instructions && (
                <Text style={styles.instructionsText}>{data.instructions}</Text>
              )}
              <Pressable
                onPress={handleViewLocation}
                accessibilityLabel="View pickup location in maps"
                accessibilityRole="button"
                hitSlop={8}
                style={styles.locationLink}
              >
                <Text style={styles.locationLinkText}>View pickup location</Text>
              </Pressable>
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── TRANSFER: Driver ────────────────────────────── */}
        {isTransfer && data.driver && (
          <>
            <View style={styles.section}>
              <SectionLabel>YOUR DRIVER</SectionLabel>
              <View style={styles.driverRow}>
                <View
                  style={styles.driverAvatar}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <Text style={styles.driverAvatarText}>{data.driver.initials}</Text>
                </View>
                <View>
                  <Text style={styles.driverName}>{data.driver.name}</Text>
                  <Text style={styles.driverRole}>{data.driver.role}</Text>
                </View>
              </View>
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── TRANSFER: Vehicle ───────────────────────────── */}
        {isTransfer && data.vehicle && (
          <>
            <View style={styles.section}>
              <SectionLabel>VEHICLE</SectionLabel>
              <Text style={styles.vehicleText}>{data.vehicle}</Text>
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── What to know (shared) ────────────────────────── */}
        {data.practicalNote && (
          <>
            <View style={styles.section}>
              <SectionLabel>WHAT TO KNOW</SectionLabel>
              <Text style={styles.practicalNoteText}>{data.practicalNote}</Text>
            </View>
            <View style={styles.divider} />
          </>
        )}

        {/* ── Actions ─────────────────────────────────────── */}
        <View style={styles.actionsSection}>
          <Pressable
            onPress={handleMessageSofia}
            accessibilityLabel={`Message Sofia regarding ${data.title}`}
            accessibilityRole="button"
            hitSlop={4}
            style={styles.actionRow}
          >
            <Text style={styles.actionTitle}>Message Sofia</Text>
            <Text style={styles.actionContext}>
              Regarding:{'\n'}
              {data.sofiaContext}
            </Text>
          </Pressable>

          <View style={styles.actionDivider} />

          <Pressable
            onPress={handleRequestChange}
            accessibilityLabel={`Request a change to ${data.title}`}
            accessibilityRole="button"
            hitSlop={4}
            style={styles.actionRow}
          >
            <Text style={styles.actionTitle}>Request a change</Text>
          </Pressable>

          <View style={styles.actionDivider} />

          <Pressable
            onPress={handleAddToCalendar}
            accessibilityLabel={`Add ${data.title} to calendar`}
            accessibilityRole="button"
            hitSlop={4}
            style={styles.actionRow}
          >
            <Text style={styles.actionTitle}>Add to calendar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Section label ────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={sectionLabelStyle} accessibilityRole="header">
      {children}
    </Text>
  );
}

const sectionLabelStyle: object = {
  fontFamily: fontFamilies.sansMedium,
  fontSize: 9,
  fontWeight: '500' as const,
  letterSpacing: 0.15 * 9,
  textTransform: 'uppercase' as const,
  color: colors.goldLight,
  marginBottom: 8,
};

// ─── Local palette ────────────────────────────────────────────────────────────

const b = {
  typeLabel: '#9A8878',
  statusText: '#7A6958',
  metaText: '#8A7462',
  urgencyText: '#7A6958',
  routeLabel: '#A89278',
  routeDetail: '#9A8878',
  connectorLine: '#E2D5C3',
  connectorDuration: '#A89278',
  instructionsText: '#8A7462',
  driverRole: '#9A8878',
  vehicleText: '#5A4A3A',
  actionContext: '#9A8878',
  actionDivider: '#EDE5D8',
  detailLabel: '#9A8878',
  unavailableText: '#9A8878',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  scroll: {
    flex: 1,
  },

  // Back
  backRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 6,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
  },
  backArrow: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: b.metaText,
  },
  backLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    color: b.metaText,
  },

  // Booking identity
  identity: {
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 18,
  },
  typeStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingType: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    color: b.typeLabel,
  },
  typeDot: {
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    color: b.typeLabel,
  },
  bookingStatus: {
    fontFamily: fontFamilies.sans,
    fontSize: 9,
    letterSpacing: 0.05 * 9,
    color: b.statusText,
  },
  bookingTitle: {
    fontFamily: fontFamilies.serif,
    fontSize: 26,
    lineHeight: 30,
    color: colors.ink,
    marginBottom: 6,
  },
  bookingMeta: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: b.metaText,
    marginBottom: 10,
  },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  nextBadge: {
    borderWidth: 0.75,
    borderColor: colors.gold,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  nextBadgeText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.12 * 8,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  urgencyText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: b.urgencyText,
  },

  // Shared divider
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },

  // Route section
  routeSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 18,
  },
  routeBlock: {
    gap: 2,
  },
  routeLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.14 * 9,
    textTransform: 'uppercase',
    color: b.routeLabel,
    marginBottom: 4,
  },
  routePlace: {
    fontFamily: fontFamilies.serif,
    fontSize: 18,
    lineHeight: 20,
    color: colors.ink,
  },
  routeDetail: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: b.routeDetail,
    marginTop: 1,
  },
  routeConnector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 12,
    paddingLeft: 2,
  },
  connectorLine: {
    flex: 1,
    height: 1,
    backgroundColor: b.connectorLine,
  },
  connectorDuration: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: b.connectorDuration,
    flexShrink: 0,
  },

  // Generic section
  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 18,
  },

  // Detail rows (rail seat, stay details)
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  detailLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: b.detailLabel,
  },
  detailValue: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.ink,
  },

  // Meeting point / location
  meetingPointName: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    marginBottom: 6,
  },
  instructionsText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: b.instructionsText,
    lineHeight: 18,
    marginBottom: 12,
  },
  locationLink: {
    alignSelf: 'flex-start',
  },
  locationLinkText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    color: colors.gold,
    letterSpacing: 0.01 * 12,
  },

  // Driver
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  driverAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  driverAvatarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 10,
    fontWeight: '500',
    color: colors.avatarText,
    letterSpacing: 0.04 * 10,
  },
  driverName: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 18,
  },
  driverRole: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: b.driverRole,
  },

  // Vehicle / simple value
  vehicleText: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: b.vehicleText,
  },

  // What to know
  practicalNoteText: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkMid,
  },

  // Actions
  actionsSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: 20,
    paddingBottom: 8,
  },
  actionRow: {
    paddingVertical: 14,
  },
  actionTitle: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.gold,
  },
  actionContext: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: b.actionContext,
    marginTop: 3,
    lineHeight: 16,
  },
  actionDivider: {
    height: 1,
    backgroundColor: b.actionDivider,
  },

  // Unavailable state
  unavailableBody: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 40,
  },
  unavailableTitle: {
    fontFamily: fontFamilies.serif,
    fontSize: 22,
    color: colors.ink,
    marginBottom: 12,
  },
  unavailableBody2: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: b.unavailableText,
    lineHeight: 20,
  },
});
