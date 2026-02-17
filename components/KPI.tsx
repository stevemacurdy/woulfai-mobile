import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { colors, font, radius, spacing } from '@/theme'

interface Props { label: string; value: string; color?: string }

export default function KPI({ label, value, color = colors.text }: Props) {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md },
  label: { fontSize: 9, color: colors.textMuted, textTransform: 'uppercase', fontWeight: '600', letterSpacing: 0.5 },
  value: { fontSize: font.xl, fontWeight: '700', fontFamily: 'monospace', marginTop: 4 },
})
