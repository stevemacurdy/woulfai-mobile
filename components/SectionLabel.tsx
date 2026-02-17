import React from 'react'
import { Text, StyleSheet } from 'react-native'
import { colors, font } from '@/theme'

export default function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.text}>{children}</Text>
}

const styles = StyleSheet.create({
  text: { fontSize: 9, color: colors.textMuted, textTransform: 'uppercase', fontWeight: '600', letterSpacing: 0.5, marginBottom: 8 },
})
