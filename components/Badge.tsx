import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { colors, font, radius } from '@/theme'

interface Props { label: string; color?: string; bg?: string }

export default function Badge({ label, color = colors.textSecondary, bg = 'rgba(255,255,255,0.05)' }: Props) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  text: { fontSize: font.xs, fontWeight: '600' },
})
