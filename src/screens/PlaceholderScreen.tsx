import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fontFamilies } from '../tokens';

interface PlaceholderScreenProps {
  name: string;
}

export function PlaceholderScreen({ name }: PlaceholderScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.screenBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: fontFamilies.sans,
    fontSize: 14,
    color: colors.goldLight,
    letterSpacing: 0.1 * 14,
  },
});
