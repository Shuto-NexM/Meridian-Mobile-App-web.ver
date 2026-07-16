import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { Message, ConversationContext } from '../messages/types';
import { openAttachmentPicker } from '../utils/attachment';

export type MessagesNavigationRoute = 'QuickRequest' | 'Notifications' | 'Profile';

interface MessagesScreenProps {
  messages: Message[];
  onAddMessage: (msg: Message) => void;
  context: ConversationContext | null;
  hasUnreadNotifications?: boolean;
  onNavigate: (route: MessagesNavigationRoute) => void;
}

export function MessagesScreen({ messages, onAddMessage, context, hasUnreadNotifications, onNavigate }: MessagesScreenProps) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);

  const [composerText, setComposerText] = useState('');
  const [activeContext, setActiveContext] = useState<ConversationContext | null>(context);

  // Track which bookingId we have already applied the change-request prefill for
  const appliedPrefillId = useRef<string | null>(null);

  // Sync active context whenever the external context prop changes
  useEffect(() => {
    setActiveContext(context);
  }, [context]);

  // Apply change-request prefill once per unique bookingId
  useEffect(() => {
    if (
      context?.mode === 'change_request' &&
      context.bookingId !== appliedPrefillId.current
    ) {
      appliedPrefillId.current = context.bookingId;
      setComposerText("I'd like to request a change to this booking.");
    }
    if (!context) {
      appliedPrefillId.current = null;
    }
  }, [context]);

  // Scroll to end on mount
  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: false });
    }, 120);
    return () => clearTimeout(t);
  }, []);

  function handleSend() {
    const text = composerText.trim();
    if (!text) return;

    onAddMessage({
      id: `u-${Date.now()}`,
      sender: 'traveller',
      text,
      timestamp: new Date(),
      showTimestampBefore: false,
      timestampLabel: null,
    });
    setComposerText('');

    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 50);
  }

  function handleAttachment() {
    openAttachmentPicker();
  }

  function handleDismissContext() {
    setActiveContext(null);
  }

  const canSend = composerText.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* ── Header ──────────────────────────────────────── */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.headerTop}>
          {/* Sofia identity */}
          <View style={styles.sofiaIdentity}>
            <View style={styles.sofiaAvatar}>
              <Text style={styles.sofiaAvatarText}>SL</Text>
            </View>
            <View style={styles.sofiaInfo}>
              <Text style={styles.sofiaName}>Sofia Laurent</Text>
              <Text style={styles.sofiaStatus}>
                Your private concierge · Available now
              </Text>
            </View>
          </View>

          {/* Header actions: bell + user avatar */}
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

        {/* Make a request — restrained, secondary, near the header */}
        <Pressable
          onPress={() => onNavigate('QuickRequest')}
          accessibilityLabel="Make a request"
          accessibilityRole="button"
          hitSlop={8}
          style={styles.makeRequestRow}
        >
          <Text style={styles.makeRequestText}>Make a request →</Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      {/* ── Message list ────────────────────────────────── */}
      <ScrollView
        ref={scrollRef}
        style={styles.messageList}
        contentContainerStyle={styles.messageListContent}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          scrollRef.current?.scrollToEnd({ animated: false })
        }
      >
        {messages.map((msg, index) => {
          const prev = index > 0 ? messages[index - 1] : null;
          const isFirstInGroup = !prev || prev.sender !== msg.sender;
          return (
            <React.Fragment key={msg.id}>
              {msg.showTimestampBefore && msg.timestampLabel && (
                <Text style={styles.timestamp}>{msg.timestampLabel}</Text>
              )}
              <MessageRow message={msg} isFirstInGroup={isFirstInGroup} />
            </React.Fragment>
          );
        })}
      </ScrollView>

      {/* ── Booking context block ───────────────────────── */}
      {activeContext && (
        <View
          style={styles.contextBlock}
          accessibilityLabel={`Regarding: ${activeContext.sofiaContext}`}
        >
          <View style={styles.contextHeader}>
            <Text style={styles.contextLabel}>REGARDING</Text>
            <Pressable
              onPress={handleDismissContext}
              accessibilityLabel="Dismiss booking context"
              accessibilityRole="button"
              hitSlop={10}
            >
              <Text style={styles.contextDismiss}>×</Text>
            </Pressable>
          </View>
          <Text style={styles.contextText}>{activeContext.sofiaContext}</Text>
        </View>
      )}

      {/* ── Composer ────────────────────────────────────── */}
      <View
        style={[
          styles.composer,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <Pressable
          onPress={handleAttachment}
          accessibilityLabel="Add attachment"
          accessibilityRole="button"
          hitSlop={10}
          style={styles.composerBtn}
        >
          <ClipIcon />
        </Pressable>

        <TextInput
          ref={inputRef}
          style={styles.composerInput}
          value={composerText}
          onChangeText={setComposerText}
          placeholder="Message Sofia…"
          placeholderTextColor={colors.inkFaint}
          multiline
          returnKeyType="default"
          blurOnSubmit={false}
          accessibilityLabel="Message composer"
        />

        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          accessibilityLabel="Send message"
          accessibilityRole="button"
          hitSlop={10}
          style={[styles.composerBtn, !canSend && styles.composerBtnDisabled]}
        >
          <SendIcon active={canSend} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Message row ─────────────────────────────────────────────────────────────

interface MessageRowProps {
  message: Message;
  isFirstInGroup: boolean;
}

function MessageRow({ message, isFirstInGroup }: MessageRowProps) {
  if (message.sender === 'traveller') {
    const requestLabel = message.type === 'request' && message.requestCategory
      ? `REQUEST · ${message.requestCategory.replace(/_/g, ' ').toUpperCase()}`
      : null;

    return (
      <View
        style={[styles.emilyRow, !isFirstInGroup && styles.consecutiveSpacing]}
        accessibilityLabel={requestLabel ? `${requestLabel}: ${message.text}` : `You: ${message.text}`}
        accessibilityRole="text"
      >
        <View style={styles.emilyBlock}>
          {requestLabel && (
            <Text style={styles.requestLabel}>{requestLabel}</Text>
          )}
          <Text style={styles.emilyText}>{message.text}</Text>
        </View>
      </View>
    );
  }

  // Concierge (Sofia)
  return (
    <View
      style={[styles.sofiaRow, !isFirstInGroup && styles.consecutiveSpacing]}
      accessibilityLabel={`Sofia: ${message.text}`}
      accessibilityRole="text"
    >
      {isFirstInGroup && (
        <Text style={styles.sofiaGroupLabel}>Sofia</Text>
      )}
      <Text style={styles.sofiaText}>{message.text}</Text>
    </View>
  );
}

// ─── Icons ───────────────────────────────────────────────────────────────────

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
        <View style={bellDotStyles.dot} />
      )}
    </View>
  );
}

const bellDotStyles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: 0,
    right: -1,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.gold,
    borderWidth: 1,
    borderColor: colors.screenBg,
  },
});

function ClipIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"
        stroke={colors.inkMuted}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SendIcon({ active }: { active: boolean }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"
        stroke={active ? colors.gold : colors.inkFaint}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// ─── Local palette ────────────────────────────────────────────────────────────

const m = {
  emilyBg: '#EDE5D8',
  sofiaGroupLabel: '#A89278',
  timestamp: '#B8AAA0',
  contextBg: '#F5F0E8',
  contextBorder: '#E2D5C3',
  contextLabel: '#A89278',
  contextText: '#7A6958',
  contextDismiss: '#9A8878',
  makeRequest: '#A89278',
  composerBorder: '#E2D5C3',
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
  },

  // Header
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sofiaIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  sofiaAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.avatarBg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sofiaAvatarText: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 11,
    fontWeight: '500',
    color: colors.avatarText,
    letterSpacing: 0.03 * 11,
  },
  sofiaInfo: {
    flex: 1,
  },
  sofiaName: {
    fontFamily: fontFamilies.sans,
    fontSize: 15,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 19,
  },
  sofiaStatus: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: colors.inkMuted,
    marginTop: 1,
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
  makeRequestRow: {
    alignSelf: 'flex-end',
    marginTop: 7,
  },
  makeRequestText: {
    fontFamily: fontFamilies.sans,
    fontSize: 11,
    color: m.makeRequest,
    letterSpacing: 0.01 * 11,
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },

  // Message list
  messageList: {
    flex: 1,
  },
  messageListContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 20,
    paddingBottom: 10,
  },

  // Timestamp divider
  timestamp: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 10,
    fontWeight: '300',
    color: m.timestamp,
    textAlign: 'center',
    letterSpacing: 0.03 * 10,
    marginBottom: 16,
    marginTop: 10,
  },

  // Sofia (concierge) messages
  sofiaRow: {
    marginBottom: 14,
  },
  sofiaGroupLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.14 * 9,
    textTransform: 'uppercase',
    color: m.sofiaGroupLabel,
    marginBottom: 5,
  },
  sofiaText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.ink,
    lineHeight: 20,
  },

  // Emily (traveller) messages
  emilyRow: {
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  emilyBlock: {
    backgroundColor: m.emilyBg,
    paddingHorizontal: 13,
    paddingVertical: 10,
    maxWidth: '82%',
  },
  emilyText: {
    fontFamily: fontFamilies.sans,
    fontSize: 13,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 19,
  },
  requestLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: colors.inkMuted,
    marginBottom: 4,
  },

  // Reduce gap between consecutive same-sender messages
  consecutiveSpacing: {
    marginTop: -6,
  },

  // Booking context block
  contextBlock: {
    borderTopWidth: 1,
    borderTopColor: m.contextBorder,
    backgroundColor: m.contextBg,
    paddingHorizontal: spacing.lg,
    paddingTop: 9,
    paddingBottom: 10,
  },
  contextHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  contextLabel: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 8,
    fontWeight: '500',
    letterSpacing: 0.15 * 8,
    textTransform: 'uppercase',
    color: m.contextLabel,
  },
  contextDismiss: {
    fontFamily: fontFamilies.sans,
    fontSize: 17,
    color: m.contextDismiss,
    lineHeight: 20,
  },
  contextText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: m.contextText,
    lineHeight: 16,
  },

  // Composer
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: m.composerBorder,
    gap: 10,
  },
  composerBtn: {
    paddingBottom: 3,
    flexShrink: 0,
  },
  composerBtnDisabled: {
    opacity: 0.35,
  },
  composerInput: {
    flex: 1,
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: colors.ink,
    maxHeight: 100,
    paddingVertical: 4,
    lineHeight: 19,
  },
});
