import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontFamilies } from '../tokens';

export type TabName = 'Home' | 'Journey' | 'Messages' | 'Documents';

interface BottomNavigationProps {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
  hasUnreadMessages?: boolean;
}

export function BottomNavigation({ activeTab, onTabPress, hasUnreadMessages }: BottomNavigationProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 18) }]}>
      <TabItem
        name="Home"
        active={activeTab === 'Home'}
        onPress={() => onTabPress('Home')}
        icon={<HomeIcon active={activeTab === 'Home'} />}
      />
      <TabItem
        name="Journey"
        active={activeTab === 'Journey'}
        onPress={() => onTabPress('Journey')}
        icon={<JourneyIcon active={activeTab === 'Journey'} />}
      />
      <TabItem
        name="Messages"
        active={activeTab === 'Messages'}
        onPress={() => onTabPress('Messages')}
        icon={<MessagesIcon active={activeTab === 'Messages'} showBadge={hasUnreadMessages} />}
      />
      <TabItem
        name="Documents"
        active={activeTab === 'Documents'}
        onPress={() => onTabPress('Documents')}
        icon={<DocumentsIcon active={activeTab === 'Documents'} />}
      />
    </View>
  );
}

interface TabItemProps {
  name: string;
  active: boolean;
  onPress: () => void;
  icon: React.ReactNode;
}

function TabItem({ name, active, onPress, icon }: TabItemProps) {
  const labelColor = active ? colors.ink : colors.goldLight;
  const weight = active ? '500' : '400';

  return (
    <Pressable
      style={styles.tab}
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={name}
      accessibilityState={{ selected: active }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      {icon}
      <Text
        style={[
          styles.label,
          { color: labelColor, fontWeight: weight },
        ]}
      >
        {name}
      </Text>
    </Pressable>
  );
}

// ─── SVG Icons via inline paths ─────────────────────────────────────────────

import Svg, { Path, Rect, Circle } from 'react-native-svg';

function HomeIcon({ active }: { active: boolean }) {
  const stroke = active ? colors.ink : colors.goldLight;
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
      <Path
        d="M2.5 8.5L10 2.5L17.5 8.5V17c0 .28-.22.5-.5.5H13.5V12.5h-7V17.5H3c-.28 0-.5-.22-.5-.5V8.5Z"
        stroke={stroke}
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function JourneyIcon({ active }: { active: boolean }) {
  const stroke = active ? colors.ink : colors.goldLight;
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
      <Circle cx={10} cy={10} r={7.5} stroke={stroke} strokeWidth={1.25} />
      <Path
        d="M13.2 7L10.5 11.8 8.8 10l4.4-3Z"
        stroke={stroke}
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M8.8 10L6.8 13" stroke={stroke} strokeWidth={1.25} strokeLinecap="round" />
    </Svg>
  );
}

function MessagesIcon({ active, showBadge }: { active: boolean; showBadge?: boolean }) {
  const stroke = active ? colors.ink : colors.goldLight;
  return (
    <View style={{ position: 'relative' }}>
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Rect x={2.5} y={4.5} width={15} height={10.5} rx={1.5} stroke={stroke} strokeWidth={1.25} />
        <Path d="M2.5 6.5L10 11.25 17.5 6.5" stroke={stroke} strokeWidth={1.25} strokeLinecap="round" />
      </Svg>
      {showBadge && !active && (
        <View style={styles.badge} />
      )}
    </View>
  );
}

function DocumentsIcon({ active }: { active: boolean }) {
  const stroke = active ? colors.ink : colors.goldLight;
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
      <Path
        d="M12.5 2.5H5c-.55 0-1 .45-1 1v13c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V6l-3.5-3.5Z"
        stroke={stroke}
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M12.5 2.5V6H16" stroke={stroke} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M7.5 10.5h5M7.5 13.5h3.5" stroke={stroke} strokeWidth={1.25} strokeLinecap="round" />
    </Svg>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.navBg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingTop: 9,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    minHeight: 44,
  },
  label: {
    fontFamily: fontFamilies.sans,
    fontSize: 9.5,
    letterSpacing: 0.025 * 9.5,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: -1,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.gold,
    borderWidth: 1.5,
    borderColor: colors.navBg,
  },
});
