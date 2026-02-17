import React from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import KPI from '@/components/KPI'
import Badge from '@/components/Badge'
import { colors, font, spacing, radius } from '@/theme'

const STAGES = [
  { key: 'lead', label: 'Lead', color: colors.textMuted },
  { key: 'qualification', label: 'Qualification', color: colors.purple },
  { key: 'proposal', label: 'Proposal', color: colors.amber },
  { key: 'negotiation', label: 'Negotiation', color: colors.blue },
  { key: 'closed_won', label: 'Closed Won', color: colors.emerald },
] as const

const fmt = (n: number) => '$' + n.toLocaleString()

export default function PipelineScreen() {
  const { projects, totalPipeline, weightedPipeline, totalClosed, projectedEarnings, getContact } = useApp()
  const router = useRouter()

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* KPIs */}
      <View style={styles.kpiRow}>
        <KPI label="Pipeline" value={fmt(totalPipeline)} />
        <KPI label="Weighted" value={fmt(Math.round(weightedPipeline))} color={colors.amber} />
      </View>
      <View style={styles.kpiRow}>
        <KPI label="Closed" value={fmt(totalClosed)} color={colors.emerald} />
        <KPI label="Projected" value={fmt(Math.round(projectedEarnings))} color={colors.blue} />
      </View>

      {/* Stage groups */}
      {STAGES.map(stage => {
        const stageProjects = projects.filter(p => p.stage === stage.key)
        if (stageProjects.length === 0) return null
        return (
          <View key={stage.key} style={styles.stageGroup}>
            <View style={styles.stageHeader}>
              <View style={[styles.dot, { backgroundColor: stage.color }]} />
              <Text style={styles.stageLabel}>{stage.label}</Text>
              <Text style={styles.stageCount}>{stageProjects.length}</Text>
            </View>
            {stageProjects.map(proj => {
              const contact = getContact(proj.contactId)
              return (
                <TouchableOpacity key={proj.id} onPress={() => router.push('/project/' + proj.id)} activeOpacity={0.7}>
                  <Card style={styles.dealCard}>
                    <View style={styles.dealRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.dealName}>{proj.name}</Text>
                        <Text style={styles.dealCompany}>{contact?.company}</Text>
                      </View>
                      <View style={styles.dealRight}>
                        <Text style={styles.dealValue}>{fmt(proj.value)}</Text>
                        <Text style={styles.dealProb}>{proj.probability}%</Text>
                      </View>
                    </View>
                  </Card>
                </TouchableOpacity>
              )
            })}
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  kpiRow: { flexDirection: 'row', gap: spacing.sm },
  stageGroup: { marginTop: spacing.md },
  stageHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm, paddingHorizontal: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  stageLabel: { fontSize: font.xs, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  stageCount: { fontSize: font.xs, color: colors.textTiny, marginLeft: 'auto' },
  dealCard: { marginBottom: spacing.sm, padding: spacing.md },
  dealRow: { flexDirection: 'row', alignItems: 'center' },
  dealName: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  dealCompany: { fontSize: font.xs, color: colors.textMuted, marginTop: 2 },
  dealRight: { alignItems: 'flex-end' },
  dealValue: { fontSize: font.sm, fontWeight: '700', fontFamily: 'monospace', color: colors.text },
  dealProb: { fontSize: font.xs, color: colors.textMuted, marginTop: 2 },
})
