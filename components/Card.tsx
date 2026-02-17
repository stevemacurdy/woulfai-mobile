import React from 'react'
import { View, StyleSheet, ViewStyle } from 'react-native'
import { colors, radius, spacing } from '@/theme'

interface Props { children: React.ReactNode; style?: ViewStyle; highlight?: string }

export default function Card({ children, style, highlight }: Props) {
  return (
    <View style={[styles.card, highlight ? { borderColor: highlight + '33' } : {}, style]}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
})
