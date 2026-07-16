import React, { useEffect, useRef, useState } from 'react';
import { Platform, View, Text, Pressable, StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  CormorantGaramond_300Light,
  CormorantGaramond_300Light_Italic,
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
} from '@expo-google-fonts/cormorant-garamond';
import {
  DMSans_300Light,
  DMSans_400Regular,
  DMSans_500Medium,
} from '@expo-google-fonts/dm-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BottomNavigation, TabName } from './src/components/BottomNavigation';
import { HomeScreen, HomeNavigationRoute, HomeNavigateParams } from './src/screens/HomeScreen';
import { JourneyScreen, JourneyNavigationRoute } from './src/screens/JourneyScreen';
import { DayDetailScreen, DayDetailNavigationRoute } from './src/screens/DayDetailScreen';
import {
  BookingDetailScreen,
  BookingDetailNavigationRoute,
  BookingDetailMessagesParams,
  BookingUnavailableScreen,
} from './src/screens/BookingDetailScreen';
import { MessagesScreen, MessagesNavigationRoute } from './src/screens/MessagesScreen';
import { QuickRequestScreen } from './src/screens/QuickRequestScreen';
import { DocumentsScreen, DocumentsNavigationRoute } from './src/screens/DocumentsScreen';
import { DocumentDetailScreen, DocumentDetailNavigationRoute } from './src/screens/DocumentDetailScreen';
import { DocumentViewerScreen } from './src/screens/DocumentViewerScreen';
import { NotificationsScreen, NotificationsNavigationRoute } from './src/screens/NotificationsScreen';
import { ProfileScreen, ProfileNavigationRoute } from './src/screens/ProfileScreen';
import {
  NotificationPreferencesScreen,
  NotificationPreferencesNavigationRoute,
} from './src/screens/NotificationPreferencesScreen';
import { PaymentDetailScreen, PaymentDetailNavigationRoute } from './src/screens/PaymentDetailScreen';
import { PaymentMethodScreen } from './src/screens/PaymentMethodScreen';
import { PaymentReviewScreen } from './src/screens/PaymentReviewScreen';
import { PaymentSuccessScreen } from './src/screens/PaymentSuccessScreen';
import { PaymentReceiptScreen } from './src/screens/PaymentReceiptScreen';
import { MaskedPaymentMethod } from './src/payment/types';
import { RECEIPT_DOCUMENT } from './src/documents/demoData';
import { SignInScreen } from './src/screens/SignInScreen';
import { colors } from './src/tokens';
import { ACTIVE_HOME_DATA } from './src/home/demoData';
import { JAPAN_JOURNEY } from './src/journey/demoData';
import { DAY_DETAIL_INDEX } from './src/day/demoData';
import { BOOKING_INDEX } from './src/booking/demoData';
import { DOCUMENT_DETAIL_INDEX } from './src/documents/demoData';
import { EMILY_PROFILE } from './src/account/demoData';
import { ConversationContext } from './src/messages/types';
import { AuthProvider, useAuth } from './src/auth/context';
import { AppStoreProvider, useAppStore } from './src/store/context';
import {
  configureNotificationHandler,
  configureAndroidChannel,
  extractNotificationRoute,
  setPendingNotificationRoute,
  consumePendingNotificationRoute,
  scheduleTestNotification,
  NotificationRoute,
} from './src/notifications/notificationService';

// Configure foreground notification handler before any component renders.
// Must be called at module level so the handler is registered before the
// first notification fires.
configureNotificationHandler();

// ─── Screen stack ─────────────────────────────────────────────────────────────

type StackFrame =
  | { name: 'DayDetail'; dayId: string }
  | { name: 'BookingDetail'; bookingId: string; backLabel: string }
  | { name: 'QuickRequest' }
  | { name: 'DocumentDetail'; documentId: string }
  | { name: 'DocumentViewer'; documentId: string }
  | { name: 'Notifications' }
  | { name: 'Profile' }
  | { name: 'NotificationPreferences' }
  | { name: 'PaymentDetail' }
  | { name: 'PaymentMethod' }
  | { name: 'PaymentReview'; method: MaskedPaymentMethod; rawCardNumber: string }
  | { name: 'PaymentSuccess' }
  | { name: 'PaymentReceipt' };


// ─── App root — provides auth context ────────────────────────────────────────

export default function App() {
  const [fontsLoaded] = useFonts({
    CormorantGaramond_300Light,
    CormorantGaramond_300Light_Italic,
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_500Medium,
    DMSans_300Light,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  // Show a blank screen while fonts load; AuthProvider shows a blank screen
  // while session is being restored — the two loading states overlap neatly.
  if (!fontsLoaded) {
    return <View style={styles.loading} />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <AppStoreProvider>
          <AppShell />
        </AppStoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

// ─── App shell — reads auth state ────────────────────────────────────────────

function AppShell() {
  const { status, signIn, signOut } = useAuth();
  const { isHydrating } = useAppStore();

  useEffect(() => {
    // Set up Android channel (safe to call on every launch — idempotent)
    configureAndroidChannel().catch(() => {});

    // Detect notification that launched the app from a fully closed state.
    // Store the route so AuthenticatedShell can navigate once hydration completes.
    if (Platform.OS !== 'web') {
      Notifications.getLastNotificationResponseAsync().then((response) => {
        if (response) {
          const route = extractNotificationRoute(response);
          if (route) setPendingNotificationRoute(route);
        }
      }).catch(() => {});
    }
  }, []);

  // ── Loading — session restore and store hydration happen in parallel ────────
  if (status === 'loading' || isHydrating) {
    return <View style={styles.loading} />;
  }

  // ── Unauthenticated ────────────────────────────────────────────────────────
  if (status === 'unauthenticated') {
    return (
      <SignInScreen
        onSignIn={signIn}
        onExploreDemo={async () => { await signIn(EMILY_PROFILE.email); }}
      />
    );
  }

  // ── Authenticated ──────────────────────────────────────────────────────────
  return (
    <AuthenticatedShell onSignOut={signOut} />
  );
}

// ─── Authenticated shell ──────────────────────────────────────────────────────

interface AuthenticatedShellProps {
  onSignOut: () => Promise<void>;
}

function AuthenticatedShell({ onSignOut }: AuthenticatedShellProps) {
  const {
    isHydrating,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    notificationPreferences,
    updateNotificationPreference,
    conversationMessages,
    addConversationMessage,
    resetDemoState,
    osPermissionStatus,
    requestPushPermission,
    paymentState,
    updatePaymentState,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabName>('Home');
  const [stack, setStack] = useState<StackFrame[]>([]);
  // Context passed to Messages from BookingDetail actions; null when opening via tab nav
  const [messagesContext, setMessagesContext] = useState<ConversationContext | null>(null);

  const hasUnreadNotifications = notifications.some((n) => !n.isRead);

  // ── Navigation helpers ──────────────────────────────────────────────────────

  function push(frame: StackFrame) {
    setStack((s) => [...s, frame]);
  }

  function pop() {
    setStack((s) => s.slice(0, -1));
  }

  function clearStack() {
    setStack([]);
  }

  // Navigate to the Messages tab, optionally carrying booking context
  function goToMessages(context: ConversationContext | null = null) {
    clearStack();
    setMessagesContext(context);
    setActiveTab('Messages');
  }

  // Called when the user taps a tab in the BottomNavigation (any screen)
  function handleTabPress(tab: TabName) {
    clearStack();
    // Direct tab nav always clears Messages context so conversation shows normally
    setMessagesContext(null);
    setActiveTab(tab);
  }

  // ── Notification deep-link routing ─────────────────────────────────────────

  function handleNotificationRoute(notifRoute: NotificationRoute) {
    clearStack();
    switch (notifRoute.route) {
      case 'Journey':
        setActiveTab('Journey');
        break;
      case 'Payment':
        setActiveTab('Home');
        push({ name: 'PaymentDetail' });
        break;
      case 'DayDetail':
        setActiveTab('Journey');
        push({ name: 'DayDetail', dayId: notifRoute.dayId });
        break;
      case 'DocumentDetail':
        setActiveTab('Documents');
        push({ name: 'DocumentDetail', documentId: notifRoute.documentId });
        break;
      case 'DocumentViewer':
        setActiveTab('Documents');
        push({ name: 'DocumentViewer', documentId: notifRoute.documentId });
        break;
    }
  }

  // Ref keeps the notification listener pointing to the latest handler version
  // so it never closes over stale navigation state.
  const handleNotificationRouteRef = useRef(handleNotificationRoute);
  handleNotificationRouteRef.current = handleNotificationRoute;

  useEffect(() => {
    if (Platform.OS === 'web') return;
    // Live responses: app in background/foreground when the user taps a notification.
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const route = extractNotificationRoute(response);
      if (route) handleNotificationRouteRef.current(route);
    });
    return () => sub.remove();
  }, []);

  // Cold-start: consume any route queued by AppShell before navigation was ready.
  // Runs once when hydration completes; isHydrating starts true so this fires
  // exactly once on the first false transition.
  useEffect(() => {
    if (!isHydrating) {
      const route = consumePendingNotificationRoute();
      if (route) handleNotificationRoute(route);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrating]);

  // ── Tab-level navigation handlers ──────────────────────────────────────────

  function handleHomeNavigate(route: HomeNavigationRoute, params?: HomeNavigateParams) {
    if (route === 'Journey') {
      setActiveTab('Journey');
    } else if (route === 'Messages') {
      goToMessages();
    } else if (route === 'BookingDetail' && params?.bookingId) {
      push({ name: 'BookingDetail', bookingId: params.bookingId, backLabel: 'Today' });
    } else if (route === 'DayDetail') {
      push({ name: 'DayDetail', dayId: 'day-18-oct' });
    } else if (route === 'Notifications') {
      push({ name: 'Notifications' });
    } else if (route === 'Profile') {
      push({ name: 'Profile' });
    } else if (route === 'Payment') {
      push({ name: 'PaymentDetail' });
    }
  }

  function handleJourneyNavigate(route: JourneyNavigationRoute, dayId?: string) {
    if (route === 'DayDetail' && dayId) {
      push({ name: 'DayDetail', dayId });
    } else if (route === 'Notifications') {
      push({ name: 'Notifications' });
    } else if (route === 'Profile') {
      push({ name: 'Profile' });
    }
  }

  // ── Nested screen handlers ──────────────────────────────────────────────────

  function handleDayDetailNavigate(
    route: DayDetailNavigationRoute,
    params?: { bookingId?: string; dayId?: string },
  ) {
    if (route === 'Back') {
      pop();
    } else if (route === 'DayDetail' && params?.dayId) {
      setStack((s) => {
        const base = s.filter((f) => f.name !== 'DayDetail');
        return [...base, { name: 'DayDetail', dayId: params.dayId! }];
      });
    } else if (route === 'BookingDetail' && params?.bookingId) {
      const dayFrame = [...stack].reverse().find((f) => f.name === 'DayDetail') as
        | { name: 'DayDetail'; dayId: string }
        | undefined;
      const dayData = dayFrame ? (DAY_DETAIL_INDEX[dayFrame.dayId] ?? null) : null;
      if (!dayData) return;
      const backLabel = dayData.dateLabel.split(', ')[1] ?? dayData.dateLabel;
      push({ name: 'BookingDetail', bookingId: params.bookingId, backLabel });
    } else if (route === 'Messages') {
      goToMessages();
    }
  }

  function handleBookingDetailNavigate(
    route: BookingDetailNavigationRoute,
    params?: BookingDetailMessagesParams | { documentId: string },
  ) {
    if (route === 'Back') {
      pop();
    } else if (route === 'Messages' && params && 'bookingId' in params) {
      goToMessages(params);
    } else if (route === 'Messages') {
      goToMessages();
    } else if (route === 'DocumentDetail' && params && 'documentId' in params) {
      push({ name: 'DocumentDetail', documentId: params.documentId });
    }
  }

  function handleMessagesNavigate(route: MessagesNavigationRoute) {
    if (route === 'QuickRequest') {
      push({ name: 'QuickRequest' });
    } else if (route === 'Notifications') {
      push({ name: 'Notifications' });
    } else if (route === 'Profile') {
      push({ name: 'Profile' });
    }
  }

  function handleDocumentsNavigate(route: DocumentsNavigationRoute, params?: { documentId: string }) {
    if (route === 'TravelBook' && params?.documentId) {
      push({ name: 'DocumentViewer', documentId: params.documentId });
    } else if (route === 'DocumentDetail' && params?.documentId) {
      const docId = params.documentId;
      if (docId === 'doc-receipt') {
        // Receipt goes to PaymentReceipt screen (data comes from paymentState)
        push({ name: 'PaymentReceipt' });
      } else if (DOCUMENT_DETAIL_INDEX[docId]) {
        push({ name: 'DocumentDetail', documentId: docId });
      } else {
        push({ name: 'DocumentViewer', documentId: docId });
      }
    } else if (route === 'Notifications') {
      push({ name: 'Notifications' });
    } else if (route === 'Profile') {
      push({ name: 'Profile' });
    }
  }

  // ── Payment navigation handlers ─────────────────────────────────────────────

  function handlePaymentDetailNavigate(route: PaymentDetailNavigationRoute) {
    if (route === 'Back') {
      pop();
    } else if (route === 'Continue') {
      push({ name: 'PaymentMethod' });
    } else if (route === 'ViewInvoice') {
      push({ name: 'DocumentViewer', documentId: 'doc-invoice' });
    } else if (route === 'MessageSofia') {
      clearStack();
      goToMessages();
    }
  }

  function handlePaymentMethodContinue(method: MaskedPaymentMethod, rawCardNumber: string) {
    push({ name: 'PaymentReview', method, rawCardNumber });
  }

  function handlePaymentReviewSuccess(result: { receiptNumber: string; paidAt: string }) {
    // Persist payment state
    updatePaymentState({
      status: 'paid',
      method: topFrame?.name === 'PaymentReview' ? topFrame.method : null,
      paidAt: result.paidAt,
      receiptNumber: result.receiptNumber,
    });
    // Clear all payment frames then push success — prevents back-to-review
    setStack((s) => {
      const base = s.filter(
        (f) =>
          f.name !== 'PaymentDetail' &&
          f.name !== 'PaymentMethod' &&
          f.name !== 'PaymentReview',
      );
      return [...base, { name: 'PaymentSuccess' }];
    });
  }

  function handleProfileNavigate(route: ProfileNavigationRoute) {
    if (route === 'Back') {
      pop();
    } else if (route === 'SignOut') {
      onSignOut();
    } else if (route === 'NotificationPreferences') {
      push({ name: 'NotificationPreferences' });
    }
    // PersonalInformation, Travellers, Security, Privacy, Terms — not yet approved.
  }

  function handleNotificationPreferencesNavigate(
    route: NotificationPreferencesNavigationRoute,
  ) {
    if (route === 'Back') {
      pop();
    }
  }

  function handleDocumentDetailNavigate(
    route: DocumentDetailNavigationRoute,
    params?: { dayId?: string; documentId?: string },
  ) {
    if (route === 'Back') {
      pop();
    } else if (route === 'DayDetail' && params?.dayId) {
      // Replace DocumentDetail with DayDetail on the stack
      setStack((s) => {
        const base = s.filter((f) => f.name !== 'DocumentDetail');
        return [...base, { name: 'DayDetail', dayId: params.dayId! }];
      });
    } else if (route === 'DocumentViewer' && params?.documentId) {
      push({ name: 'DocumentViewer', documentId: params.documentId });
    }
  }

  function handleNotificationsNavigate(
    route: NotificationsNavigationRoute,
    params?: { dayId?: string; documentId?: string },
  ) {
    if (route === 'Back') {
      pop();
    } else if (route === 'DayDetail' && params?.dayId) {
      clearStack();
      setActiveTab('Journey');
      push({ name: 'DayDetail', dayId: params.dayId });
    } else if (route === 'Messages') {
      clearStack();
      goToMessages();
    } else if (route === 'DocumentDetail' && params?.documentId) {
      clearStack();
      setActiveTab('Documents');
      push({ name: 'DocumentDetail', documentId: params.documentId });
    } else if (route === 'Journey') {
      clearStack();
      setActiveTab('Journey');
    } else if (route === 'Payment') {
      clearStack();
      setActiveTab('Home');
      push({ name: 'PaymentDetail' });
    }
  }

  // ── Resolve current screen data ────────────────────────────────────────────

  const topFrame = stack[stack.length - 1] ?? null;

  const dayDetailData = (() => {
    const frame = [...stack].reverse().find((f) => f.name === 'DayDetail') as
      | { name: 'DayDetail'; dayId: string }
      | undefined;
    return frame ? (DAY_DETAIL_INDEX[frame.dayId] ?? null) : null;
  })();

  const bookingData = (() => {
    if (topFrame?.name !== 'BookingDetail') return null;
    return BOOKING_INDEX[topFrame.bookingId] ?? null;
  })();

  const bookingBackLabel = topFrame?.name === 'BookingDetail' ? topFrame.backLabel : 'Back';

  const documentDetailContent = (() => {
    if (topFrame?.name !== 'DocumentDetail') return null;
    return DOCUMENT_DETAIL_INDEX[topFrame.documentId] ?? null;
  })();

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <View style={styles.shell}>
      {/* Tab screens — hidden (not unmounted) while a nested screen is active */}
      <View style={[styles.tabContent, stack.length > 0 && styles.hidden]}>
        {activeTab === 'Home' && (
          <HomeScreen
            data={ACTIVE_HOME_DATA}
            hasUnreadNotifications={hasUnreadNotifications}
            onNavigate={handleHomeNavigate}
            paymentPaid={paymentState.status === 'paid'}
          />
        )}
        {activeTab === 'Journey' && (
          <JourneyScreen data={JAPAN_JOURNEY} onNavigate={handleJourneyNavigate} />
        )}
        {activeTab === 'Messages' && (
          <MessagesScreen
            messages={conversationMessages}
            onAddMessage={addConversationMessage}
            context={messagesContext}
            hasUnreadNotifications={hasUnreadNotifications}
            onNavigate={handleMessagesNavigate}
          />
        )}
        {activeTab === 'Documents' && (
          <DocumentsScreen
            hasUnreadNotifications={hasUnreadNotifications}
            onNavigate={handleDocumentsNavigate}
            paidDocuments={paymentState.status === 'paid' ? [RECEIPT_DOCUMENT] : undefined}
          />
        )}
        <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
      </View>

      {/* DayDetail overlay */}
      {stack.some((f) => f.name === 'DayDetail') && topFrame?.name === 'DayDetail' && (
        <View style={styles.overlay}>
          {dayDetailData ? (
            <DayDetailScreen data={dayDetailData} onNavigate={handleDayDetailNavigate} />
          ) : (
            <ContentUnavailableScreen
              message="This day could not be found."
              onBack={pop}
            />
          )}
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* BookingDetail overlay — sits on top of everything */}
      {topFrame?.name === 'BookingDetail' && (
        <View style={styles.overlay}>
          {bookingData ? (
            <BookingDetailScreen
              data={bookingData}
              backLabel={bookingBackLabel}
              onNavigate={handleBookingDetailNavigate}
            />
          ) : (
            <BookingUnavailableScreen onBack={pop} />
          )}
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* QuickRequest overlay — no bottom nav per design */}
      {topFrame?.name === 'QuickRequest' && (
        <View style={styles.overlay}>
          <QuickRequestScreen
            onAddMessage={addConversationMessage}
            onBack={pop}
          />
        </View>
      )}

      {/* DocumentDetail overlay */}
      {topFrame?.name === 'DocumentDetail' && (
        <View style={styles.overlay}>
          {documentDetailContent ? (
            <DocumentDetailScreen
              content={documentDetailContent}
              onNavigate={handleDocumentDetailNavigate}
            />
          ) : (
            <ContentUnavailableScreen
              message="This document's details could not be loaded."
              onBack={pop}
            />
          )}
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* DocumentViewer overlay — no bottom nav; full-page document reader */}
      {topFrame?.name === 'DocumentViewer' && (
        <View style={styles.overlay}>
          <DocumentViewerScreen
            documentId={topFrame.documentId}
            onBack={pop}
          />
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* Notifications overlay — no bottom nav per design */}
      {topFrame?.name === 'Notifications' && (
        <View style={styles.overlay}>
          <NotificationsScreen
            notifications={notifications}
            onMarkRead={markNotificationRead}
            onMarkAllRead={markAllNotificationsRead}
            onNavigate={handleNotificationsNavigate}
          />
        </View>
      )}

      {/* Profile overlay — no bottom nav per design */}
      {topFrame?.name === 'Profile' && (
        <View style={styles.overlay}>
          <ProfileScreen
            profile={EMILY_PROFILE}
            onNavigate={handleProfileNavigate}
            onResetDemo={resetDemoState}
            onTestNotification={__DEV__ ? scheduleTestNotification : undefined}
          />
        </View>
      )}

      {/* NotificationPreferences overlay — no bottom nav per design */}
      {topFrame?.name === 'NotificationPreferences' && (
        <View style={styles.overlay}>
          <NotificationPreferencesScreen
            preferences={notificationPreferences}
            onUpdate={updateNotificationPreference}
            onNavigate={handleNotificationPreferencesNavigate}
            osPermissionStatus={osPermissionStatus}
            onRequestPushPermission={requestPushPermission}
          />
        </View>
      )}

      {/* PaymentDetail overlay */}
      {topFrame?.name === 'PaymentDetail' && (
        <View style={styles.overlay}>
          <PaymentDetailScreen
            paymentState={paymentState}
            onNavigate={handlePaymentDetailNavigate}
          />
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* PaymentMethod overlay */}
      {topFrame?.name === 'PaymentMethod' && (
        <View style={styles.overlay}>
          <PaymentMethodScreen
            onBack={pop}
            onContinue={handlePaymentMethodContinue}
          />
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* PaymentReview overlay */}
      {topFrame?.name === 'PaymentReview' && (
        <View style={styles.overlay}>
          <PaymentReviewScreen
            method={topFrame.method}
            rawCardNumber={topFrame.rawCardNumber}
            onBack={pop}
            onSuccess={handlePaymentReviewSuccess}
          />
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}

      {/* PaymentSuccess overlay — no back, no bottom nav */}
      {topFrame?.name === 'PaymentSuccess' && (
        <View style={styles.overlay}>
          <PaymentSuccessScreen
            paymentState={paymentState}
            onViewReceipt={() => push({ name: 'PaymentReceipt' })}
            onReturnHome={() => {
              clearStack();
              setActiveTab('Home');
            }}
          />
        </View>
      )}

      {/* PaymentReceipt overlay */}
      {topFrame?.name === 'PaymentReceipt' && (
        <View style={styles.overlay}>
          <PaymentReceiptScreen
            paymentState={paymentState}
            onBack={pop}
          />
          <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
        </View>
      )}
    </View>
  );
}

function ContentUnavailableScreen({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <View style={styles.unavailable}>
      <Pressable onPress={onBack} hitSlop={12} accessibilityLabel="Back" accessibilityRole="button">
        <Text style={styles.unavailableBack}>← Back</Text>
      </Pressable>
      <Text style={styles.unavailableMsg}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  shell: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },
  tabContent: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.screenBg,
  },
  unavailable: {
    flex: 1,
    backgroundColor: colors.screenBg,
    paddingTop: 60,
    paddingHorizontal: 24,
    gap: 32,
  },
  unavailableBack: {
    fontFamily: 'DMSans_300Light',
    fontSize: 12,
    color: '#9A8878',
  },
  unavailableMsg: {
    fontFamily: 'DMSans_300Light',
    fontSize: 13,
    color: '#9A8878',
    textAlign: 'center',
  },
});
