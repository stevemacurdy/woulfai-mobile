import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'
import type { Stage } from '@/types'

const STAGES: Stage[] = ['lead', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost']

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { projects, getContact, updateProject } = useApp()
  const router = useRouter()
  const proj = projects.find(p => p.id === id)
  const contact = proj ? getContact(proj.contactId) : null

  const [value, setValue] = useState(String(proj?.value || 0))
  const [prob, setProb] = useState(String(proj?.probability || 0))
  const [desc, setDesc] = useState(proj?.description || '')

  if (!proj) return <View style={styles.container}><Text style={{ color: '#fff' }}>Project not found</Text></View>

  const save = () => {
    updateProject(proj.id, { value: parseInt(value) || 0, probability: parseInt(prob) || 0, description: desc })
    Alert.alert('Saved', 'Project updated')
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.title}>{proj.name}</Text>
        <Text style={styles.subtitle}>{contact?.name} · {contact?.company}</Text>
        <Text style={styles.subtitle}>{contact?.email} · {contact?.phone}</Text>
      </Card>

      <Card>
        <SectionLabel>Edit Details</SectionLabel>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Value ($)</Text>
          <TextInput value={value} onChangeText={setValue} keyboardType="numeric" style={styles.fieldInput} />
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Probability (%)</Text>
          <TextInput value={prob} onChangeText={setProb} keyboardType="numeric" style={styles.fieldInput} />
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.fieldLabel}>Stage</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {STAGES.map(s => (
                <TouchableOpacity key={s} onPress={() => updateProject(proj.id, { stage: s })}
                  style={[styles.chip, proj.stage === s && styles.chipActive]}>
                  <Text style={[styles.chipText, proj.stage === s && { color: '#fff' }]}>{s.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
        <SectionLabel>Description</SectionLabel>
        <TextInput value={desc} onChangeText={setDesc} multiline style={styles.textArea} />
        <TouchableOpacity onPress={save} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>Save Changes</Text>
        </TouchableOpacity>
      </Card>

      <Card>
        <SectionLabel>Activity History</SectionLabel>
        {proj.history.slice().reverse().map((h, i) => (
          <View key={i} style={styles.histRow}>
            <Text style={styles.histDate}>{h.date}</Text>
            <Text style={styles.histAction}>{h.action}</Text>
            <Text style={styles.histDetail}>{h.details}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontSize: font.xl, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: font.sm, color: colors.textMuted, marginTop: 4 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  fieldLabel: { fontSize: font.sm, color: colors.textSecondary },
  fieldInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8, color: colors.text, fontSize: font.sm, fontFamily: 'monospace', width: 120, textAlign: 'right' },
  chipRow: { flexDirection: 'row', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
  textArea: { backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: 12, color: colors.textSecondary, fontSize: font.sm, minHeight: 80, textAlignVertical: 'top', marginBottom: 12 },
  saveBtn: { backgroundColor: colors.blue, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center' },
  saveBtnText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  histRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  histDate: { fontSize: font.xs, color: colors.textTiny, width: 70 },
  histAction: { fontSize: font.xs, color: colors.blue, width: 80 },
  histDetail: { fontSize: font.xs, color: colors.textMuted, flex: 1 },
})
