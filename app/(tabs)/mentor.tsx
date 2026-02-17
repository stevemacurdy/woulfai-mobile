import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'
import type { Sentiment } from '@/types'

export default function MentorScreen() {
  const { openProjects, getContact, addMentorNote, projects } = useApp()
  const [projId, setProjId] = useState<string | null>(null)
  const [wantedProposal, setWantedProposal] = useState<boolean | null>(null)
  const [gaveGoAhead, setGaveGoAhead] = useState<boolean | null>(null)
  const [modifications, setModifications] = useState('')
  const [concerns, setConcerns] = useState('')
  const [nextSteps, setNextSteps] = useState('')
  const [sentiment, setSentiment] = useState<Sentiment>('neutral')

  const proj = projId ? projects.find(p => p.id === projId) : null

  const submit = () => {
    if (!projId) { Alert.alert('Required', 'Select a project first'); return }
    addMentorNote(projId, {
      id: 'mn-' + Date.now(), date: new Date().toISOString().slice(0, 10),
      wantedProposal, gaveGoAhead, modifications, concerns, nextSteps, sentiment,
    })
    Alert.alert('Saved', 'Pipeline updated based on analysis.')
    setWantedProposal(null); setGaveGoAhead(null); setModifications(''); setConcerns(''); setNextSteps(''); setSentiment('neutral')
  }

  const BoolPicker = ({ label, value, onChange }: { label: string; value: boolean | null; onChange: (v: boolean | null) => void }) => (
    <View style={styles.boolGroup}>
      <Text style={styles.boolLabel}>{label}</Text>
      <View style={styles.boolRow}>
        {[{ v: true, l: 'Yes' }, { v: false, l: 'No' }, { v: null, l: 'N/A' }].map(opt => (
          <TouchableOpacity key={String(opt.v)} onPress={() => onChange(opt.v)}
            style={[styles.boolBtn, value === opt.v && styles.boolBtnActive]}>
            <Text style={[styles.boolBtnText, value === opt.v && { color: '#fff' }]}>{opt.l}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card highlight={colors.purple}>
        <View style={styles.headerRow}>
          <Text style={{ fontSize: 20 }}>{'\uD83E\uDDE0'}</Text>
          <Text style={styles.headerText}>Sales Mentor AI</Text>
        </View>
        <Text style={styles.headerSub}>Record post-call analysis. Answers auto-update pipeline probability and stage.</Text>
      </Card>

      {/* Project selector */}
      <Card>
        <SectionLabel>Select Project</SectionLabel>
        {openProjects.map(p => (
          <TouchableOpacity key={p.id} onPress={() => setProjId(p.id)}
            style={[styles.projRow, projId === p.id && { borderColor: colors.blue }]}>
            <Text style={styles.projName}>{p.name}</Text>
            <Text style={styles.projCompany}>{getContact(p.contactId)?.company}</Text>
          </TouchableOpacity>
        ))}
      </Card>

      {proj && (
        <Card>
          <Text style={styles.formTitle}>Post-Call: {proj.name}</Text>
          <BoolPicker label="Did they want a proposal?" value={wantedProposal} onChange={setWantedProposal} />
          <BoolPicker label="Did they give the go-ahead?" value={gaveGoAhead} onChange={setGaveGoAhead} />

          <View style={styles.boolGroup}>
            <Text style={styles.boolLabel}>Call Sentiment</Text>
            <View style={styles.boolRow}>
              {[{ v: 'positive' as const, l: 'Positive', c: colors.emerald }, { v: 'neutral' as const, l: 'Neutral', c: colors.textMuted }, { v: 'cautious' as const, l: 'Cautious', c: colors.amber }].map(opt => (
                <TouchableOpacity key={opt.v} onPress={() => setSentiment(opt.v)}
                  style={[styles.boolBtn, sentiment === opt.v && { backgroundColor: opt.c }]}>
                  <Text style={[styles.boolBtnText, sentiment === opt.v && { color: '#fff' }]}>{opt.l}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <SectionLabel>Modifications Requested</SectionLabel>
          <TextInput value={modifications} onChangeText={setModifications} multiline placeholder="Any changes they asked for..."
            placeholderTextColor={colors.textTiny} style={styles.textArea} />

          <SectionLabel>Concerns</SectionLabel>
          <TextInput value={concerns} onChangeText={setConcerns} multiline placeholder="Pricing, timeline, scope..."
            placeholderTextColor={colors.textTiny} style={styles.textArea} />

          <SectionLabel>Next Steps</SectionLabel>
          <TextInput value={nextSteps} onChangeText={setNextSteps} multiline placeholder="What happens next..."
            placeholderTextColor={colors.textTiny} style={styles.textArea} />

          <TouchableOpacity onPress={submit} style={styles.submitBtn}>
            <Text style={styles.submitText}>Save Analysis & Update Pipeline</Text>
          </TouchableOpacity>
        </Card>
      )}

      {/* History */}
      {proj && proj.mentorNotes.length > 0 && (
        <Card>
          <SectionLabel>Previous Notes</SectionLabel>
          {proj.mentorNotes.slice().reverse().map(note => (
            <View key={note.id} style={styles.noteRow}>
              <Text style={styles.noteDate}>{note.date}</Text>
              <Text style={[styles.noteSentiment, { color: note.sentiment === 'positive' ? colors.emerald : note.sentiment === 'cautious' ? colors.amber : colors.textMuted }]}>{note.sentiment}</Text>
              {note.nextSteps ? <Text style={styles.noteNext}>Next: {note.nextSteps}</Text> : null}
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  headerText: { fontSize: font.md, fontWeight: '700', color: colors.purple },
  headerSub: { fontSize: font.sm, color: colors.textMuted },
  projRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, marginBottom: 6 },
  projName: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  projCompany: { fontSize: font.sm, color: colors.textMuted },
  formTitle: { fontSize: font.md, fontWeight: '700', color: colors.text, marginBottom: 16 },
  boolGroup: { marginBottom: 16 },
  boolLabel: { fontSize: font.sm, color: colors.textSecondary, marginBottom: 8 },
  boolRow: { flexDirection: 'row', gap: spacing.sm },
  boolBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.05)' },
  boolBtnActive: { backgroundColor: colors.blue },
  boolBtnText: { fontSize: font.sm, fontWeight: '600', color: colors.textMuted },
  textArea: { backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: 12, color: colors.textSecondary, fontSize: font.sm, minHeight: 60, textAlignVertical: 'top', marginBottom: 12 },
  submitBtn: { backgroundColor: colors.purple, paddingVertical: 14, borderRadius: radius.md, alignItems: 'center', marginTop: 8 },
  submitText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  noteDate: { fontSize: font.xs, color: colors.textTiny },
  noteSentiment: { fontSize: font.xs, fontWeight: '600' },
  noteNext: { fontSize: font.sm, color: colors.blue, flex: 1 },
})
