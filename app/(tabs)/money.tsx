import React from 'react'
import { View, Text, ScrollView, TextInput, StyleSheet } from 'react-native'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import KPI from '@/components/KPI'
import Badge from '@/components/Badge'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'
import { Picker } from 'react-native'

const fmt = (n: number) => '$' + n.toLocaleString()
const fmtd = (n: number) => '$' + n.toFixed(2)

export default function MoneyScreen() {
  const { projects, totalClosed, commission, projectedEarnings, totalExpenses, commParams, setCommParams, weightedPipeline } = useApp()
  const active = projects.filter(p => p.stage !== 'closed_lost')

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* KPIs */}
      <View style={styles.kpiRow}>
        <KPI label="Closed Revenue" value={fmt(totalClosed)} color={colors.emerald} />
        <KPI label="Commission" value={fmtd(commission)} color={colors.blue} />
      </View>
      <View style={styles.kpiRow}>
        <KPI label="Projected" value={fmtd(projectedEarnings)} color={colors.amber} />
        <KPI label="Expenses" value={fmtd(totalExpenses)} color={colors.rose} />
      </View>

      {/* Params */}
      <Card>
        <SectionLabel>Commission Parameters</SectionLabel>
        <View style={styles.paramRow}>
          <Text style={styles.paramLabel}>Rate (%)</Text>
          <TextInput value={String(commParams.commissionRate)} keyboardType="decimal-pad"
            onChangeText={v => setCommParams({ ...commParams, commissionRate: parseFloat(v) || 0 })}
            style={styles.paramInput} />
        </View>
        {commParams.model !== 'percent_gross' && (
          <View style={styles.paramRow}>
            <Text style={styles.paramLabel}>Base Salary</Text>
            <TextInput value={String(commParams.baseSalary)} keyboardType="numeric"
              onChangeText={v => setCommParams({ ...commParams, baseSalary: parseFloat(v) || 0 })}
              style={styles.paramInput} />
          </View>
        )}
      </Card>

      {/* Breakdown */}
      <Card>
        <SectionLabel>Project Breakdown</SectionLabel>
        {active.map(p => {
          const weighted = p.value * p.probability / 100
          const comm = weighted * (commParams.commissionRate / 100)
          return (
            <View key={p.id} style={styles.breakRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.breakName}>{p.name}</Text>
                <Text style={styles.breakMeta}>{p.stage.replace('_', ' ')} · {p.probability}%</Text>
              </View>
              <View style={styles.breakRight}>
                <Text style={styles.breakValue}>{fmt(p.value)}</Text>
                <Text style={styles.breakComm}>{fmtd(comm)}</Text>
              </View>
            </View>
          )
        })}
        <View style={[styles.breakRow, { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }]}>
          <Text style={[styles.breakName, { fontWeight: '700' }]}>Total Projected</Text>
          <Text style={[styles.breakComm, { fontWeight: '700', fontSize: font.lg }]}>{fmtd(projectedEarnings)}</Text>
        </View>
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  kpiRow: { flexDirection: 'row', gap: spacing.sm },
  paramRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  paramLabel: { fontSize: font.sm, color: colors.textSecondary },
  paramInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8, color: colors.text, fontSize: font.sm, fontFamily: 'monospace', width: 100, textAlign: 'right' },
  breakRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  breakName: { fontSize: font.sm, color: colors.text },
  breakMeta: { fontSize: font.xs, color: colors.textTiny, marginTop: 2 },
  breakRight: { alignItems: 'flex-end' },
  breakValue: { fontSize: font.sm, fontFamily: 'monospace', color: colors.textMuted },
  breakComm: { fontSize: font.sm, fontFamily: 'monospace', color: colors.emerald, marginTop: 2 },
})
