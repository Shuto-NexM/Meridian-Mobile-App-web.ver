import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, fontFamilies, spacing } from '../tokens';
import { Message } from '../messages/types';
import { RequestCategory } from '../requests/types';
import { CATEGORIES } from '../requests/categories';
import { buildRequestMessage } from '../requests/service';
import { openAttachmentPicker } from '../utils/attachment';

type QuickRequestView = 'categories' | 'composer';

interface QuickRequestScreenProps {
  onAddMessage: (msg: Message) => void;
  onBack: () => void;
}

export function QuickRequestScreen({ onAddMessage, onBack }: QuickRequestScreenProps) {
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<QuickRequestView>('categories');
  const [selectedCategory, setSelectedCategory] = useState<RequestCategory | null>(null);
  const [requestText, setRequestText] = useState('');
  const inputRef = useRef<TextInput>(null);

  function handleSelectCategory(cat: RequestCategory) {
    setSelectedCategory(cat);
    setRequestText('');
    setView('composer');
    setTimeout(() => inputRef.current?.focus(), 150);
  }

  function handleBackFromComposer() {
    setView('categories');
    setSelectedCategory(null);
  }

  function handleSendRequest() {
    const text = requestText.trim();
    if (!text || !selectedCategory) return;
    const msg = buildRequestMessage({ category: selectedCategory, text });
    onAddMessage(msg);
    onBack();
  }

  function handleAttachment() {
    openAttachmentPicker();
  }

  const canSend = requestText.trim().length > 0;

  if (view === 'composer' && selectedCategory) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Pressable
            onPress={handleBackFromComposer}
            accessibilityLabel="Back to Make a request"
            accessibilityRole="button"
            hitSlop={12}
            style={styles.backRow}
          >
            <Text style={styles.backText}>← Make a request</Text>
          </Pressable>
        </View>

        <View style={styles.divider} />

        <ScrollView
          style={styles.composerScroll}
          contentContainerStyle={[
            styles.composerScrollContent,
            { paddingBottom: insets.bottom + 80 },
          ]}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Category eyebrow */}
          <Text style={styles.categoryEyebrow}>
            {selectedCategory.label.toUpperCase()}
          </Text>

          {/* Composer heading */}
          <Text style={styles.composerHeading}>
            {selectedCategory.composerHeading}
          </Text>

          {/* Free-text input area */}
          <TextInput
            ref={inputRef}
            style={styles.requestInput}
            value={requestText}
            onChangeText={setRequestText}
            placeholder={selectedCategory.composerPlaceholder}
            placeholderTextColor={colors.inkFaint}
            multiline
            textAlignVertical="top"
            autoCorrect
            autoCapitalize="sentences"
            accessibilityLabel={`${selectedCategory.label} request input`}
          />
        </ScrollView>

        {/* Composer toolbar */}
        <View
          style={[
            styles.toolbar,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          <Pressable
            onPress={handleAttachment}
            accessibilityLabel="Add attachment"
            accessibilityRole="button"
            hitSlop={10}
            style={styles.toolbarBtn}
          >
            <ClipIcon />
          </Pressable>

          <View style={styles.toolbarSpacer} />

          <Pressable
            onPress={handleSendRequest}
            disabled={!canSend}
            accessibilityLabel="Send request"
            accessibilityRole="button"
            hitSlop={10}
            style={[styles.sendBtn, !canSend && styles.sendBtnDisabled]}
          >
            <Text style={[styles.sendBtnText, !canSend && styles.sendBtnTextDisabled]}>
              Send request
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    );
  }

  // Category selection view
  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          accessibilityLabel="Back to Messages"
          accessibilityRole="button"
          hitSlop={12}
          style={styles.backRow}
        >
          <Text style={styles.backText}>← Messages</Text>
        </Pressable>
      </View>

      <View style={styles.divider} />

      <ScrollView
        style={styles.categoriesScroll}
        contentContainerStyle={[
          styles.categoriesScrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Eyebrow */}
        <Text style={styles.eyebrow}>MAKE A REQUEST</Text>

        {/* Heading */}
        <Text style={styles.heading}>How can we help?</Text>

        {/* Subtitle */}
        <Text style={styles.subtitle}>
          Tell Sofia what you need and she will take care of the details.
        </Text>

        <View style={styles.categoriesDivider} />

        {/* Category rows */}
        {CATEGORIES.map((cat, index) => (
          <React.Fragment key={cat.id}>
            <Pressable
              onPress={() => handleSelectCategory(cat)}
              accessibilityLabel={`${cat.label}: ${cat.description}`}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.categoryRow,
                pressed && styles.categoryRowPressed,
              ]}
            >
              <View style={styles.categoryText}>
                <Text style={styles.categoryLabel}>{cat.label}</Text>
                <Text style={styles.categoryDescription}>{cat.description}</Text>
              </View>
              <ChevronIcon />
            </Pressable>
            {index < CATEGORIES.length - 1 && (
              <View style={styles.rowDivider} />
            )}
          </React.Fragment>
        ))}
      </ScrollView>
    </View>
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

// ─── Local palette ────────────────────────────────────────────────────────────

const p = {
  eyebrow: '#A89278',
  subtitle: '#7A6958',
  categoryDescription: '#7A6958',
  rowDivider: '#E8DDD0',
  sendBg: '#1D1410',
  sendText: '#F3EDE2',
  sendDisabledBg: '#E2D5C3',
  sendDisabledText: '#A89278',
  inputBg: '#EDE7DB',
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
    paddingBottom: 12,
  },
  backRow: {
    alignSelf: 'flex-start',
  },
  backText: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 12,
    fontWeight: '300',
    color: colors.inkMuted,
    letterSpacing: 0.01 * 12,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
  },

  // Category selection
  categoriesScroll: {
    flex: 1,
  },
  categoriesScrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 28,
  },
  eyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.eyebrow,
    marginBottom: 12,
  },
  heading: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 26,
    color: colors.ink,
    lineHeight: 32,
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 13,
    fontWeight: '300',
    color: p.subtitle,
    lineHeight: 19,
    marginBottom: 24,
  },
  categoriesDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginBottom: 0,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  categoryRowPressed: {
    opacity: 0.6,
  },
  categoryText: {
    flex: 1,
  },
  categoryLabel: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    fontWeight: '400',
    color: colors.ink,
    lineHeight: 19,
    marginBottom: 2,
  },
  categoryDescription: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 11,
    fontWeight: '300',
    color: p.categoryDescription,
    lineHeight: 16,
  },
  rowDivider: {
    height: 1,
    backgroundColor: p.rowDivider,
  },

  // Composer
  composerScroll: {
    flex: 1,
  },
  composerScrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: 28,
  },
  categoryEyebrow: {
    fontFamily: fontFamilies.sansMedium,
    fontSize: 9,
    fontWeight: '500',
    letterSpacing: 0.15 * 9,
    textTransform: 'uppercase',
    color: p.eyebrow,
    marginBottom: 12,
  },
  composerHeading: {
    fontFamily: fontFamilies.serifItalic,
    fontSize: 22,
    color: colors.ink,
    lineHeight: 28,
    marginBottom: 24,
  },
  requestInput: {
    fontFamily: fontFamilies.sansLight,
    fontSize: 14,
    fontWeight: '300',
    color: colors.ink,
    lineHeight: 22,
    minHeight: 140,
    backgroundColor: p.inputBg,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },

  // Composer toolbar
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    gap: 12,
  },
  toolbarBtn: {
    flexShrink: 0,
    paddingBottom: 2,
  },
  toolbarSpacer: {
    flex: 1,
  },
  sendBtn: {
    backgroundColor: p.sendBg,
    paddingHorizontal: 20,
    paddingVertical: 10,
    flexShrink: 0,
  },
  sendBtnDisabled: {
    backgroundColor: p.sendDisabledBg,
  },
  sendBtnText: {
    fontFamily: fontFamilies.sans,
    fontSize: 12,
    fontWeight: '400',
    color: p.sendText,
    letterSpacing: 0.03 * 12,
  },
  sendBtnTextDisabled: {
    color: p.sendDisabledText,
  },
});
