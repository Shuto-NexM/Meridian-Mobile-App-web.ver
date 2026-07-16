import React from 'react';
import { View } from 'react-native';
import { colors, spacing } from '../tokens';

interface DividerProps {
  marginHorizontal?: number;
}

export function Divider({ marginHorizontal = spacing.lg }: DividerProps) {
  return (
    <View
      style={{
        height: 1,
        backgroundColor: colors.divider,
        marginHorizontal,
      }}
    />
  );
}
