import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import Badge from '@/components/Badge'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'
import type { PersonalityType } from '@/types'

const PROFILES: Record<PersonalityType, { label: string; color: string; dos: string[]; donts: string[]; opener: string; objection: string; closer: string }> = {
  driver: { label: 'Driver', color: colors.rose,
    dos: ['Be direct and concise', 'Focus on results and ROI', 'Come prepared with options', 'Respect their time'],
    donts: ['Ramble or over-explain', 'Be indecisive', 'Overload with details', 'Challenge publicly'],
    opener: 'Lead with ROI: "Here\'s what this does for your bottom line in 90 days."',
    objection: 'Counter with speed-to-value: "Every week without this costs you $X."',
    closer: 'Direct: "Shall I draft the SOW for your review by Friday?"',
  },
  analytical: { label: 'Analytical', color: colors.blue,
    dos: ['Provide detailed data and specs', 'Give time to process', 'Follow up in writing', 'Be factual'],
    donts: ['Rush them to decide', 'Be vague or emotional', 'Skip the fine print', 'Use high-pressure tactics'],
    opener: 'Open with data: "I\'ve prepared a detailed comparison."',
    objection: 'Have backup docs ready: "Great question — here\'s the spec sheet."',
    closer: 'Summary: "We\'ve covered all criteria — here\'s the decision matrix."',
  },
  expressive: { label: 'Expressive', color: colors.amber,
    dos: ['Share the big-picture vision', 'Be enthusiastic', 'Use storytelling', 'Acknowledge their ideas'],
    donts: ['Focus only on spreadsheets', 'Be monotone', 'Ignore their input', 'Be overly formal'],
    opener: 'Start with vision: "Imagine what your operation looks like in 6 months."',
    objection: 'Gently redirect: "I love that — let\'s capture it and nail down next steps."',
    closer: 'Vision: "Let\'s make this happen — what does your ideal kickoff look like?"',
  },
  amiable: { label: 'Amiable', color: colors.emerald,
    dos: ['Build personal rapport', 'Include their team', 'Be patient', 'Provide reassurance'],
    donts: ['Be aggressive', 'Force quick decisions', 'Ignore concerns', 'Criticize their process'],
    opener: 'Begin with check-in: "How\'s the team doing? I want this to work for everyone."',
    objection: 'Offer team support: "Would it help if I presented to your group?"',
    closer: 'Consensus: "Once your team is comfortable, contracts are ready same day."',
  },
}

export default function IntelScreen() {
  const { contacts, projects } = useApp()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const contact = selectedId ? contacts.find(c => c.id === selectedId) : null
  const profile = contact ? PROFILES[contact.personality] : null
  const contactProjects = contact ? projects.filter(p => p.contactId === contact.id) : []

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Contact chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
        <View style={styles.chipRow}>
          {contacts.map(c => (
            <TouchableOpacity key={c.id} onPress={() => setSelectedId(c.id)}
              style={[styles.chip, selectedId === c.id && styles.chipActive]}>
              <Text style={[styles.chipText, selectedId === c.id && { color: colors.text }]}>{c.name.split(' ')[0]}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {contact && profile && (
        <>
          {/* Contact info */}
          <Card>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactSub}>{contact.title} · {contact.company}</Text>
            <Text style={[styles.contactSub, { marginTop: 8 }]}>{contact.email}</Text>
            <Text style={styles.contactSub}>{contact.phone}</Text>
            <View style={styles.divider} />
            <Text style={styles.notes}>{contact.notes}</Text>
            {contactProjects.length > 0 && (
              <>
                <View style={styles.divider} />
                <SectionLabel>Active Projects</SectionLabel>
                {contactProjects.map(p => (
                  <View key={p.id} style={styles.projRow}>
                    <Text style={styles.projName}>{p.name}</Text>
                    <Text style={styles.projValue}>{'$' + p.value.toLocaleString()}</Text>
                  </View>
                ))}
              </>
            )}
          </Card>

          {/* Personality */}
          <Card highlight={profile.color}>
            <Text style={[styles.personality, { color: profile.color }]}>{profile.label}</Text>
            <View style={styles.divider} />
            <SectionLabel>{'\u2713 DO'}</SectionLabel>
            {profile.dos.map((d, i) => <Text key={i} style={styles.doItem}>{'  \u2022  ' + d}</Text>)}
            <View style={{ height: 12 }} />
            <SectionLabel>{'\u2717 DON\'T'}</SectionLabel>
            {profile.donts.map((d, i) => <Text key={i} style={styles.dontItem}>{'  \u2022  ' + d}</Text>)}
          </Card>

          {/* Battle Card */}
          <Card>
            <Text style={styles.battleTitle}>{'\u2694\uFE0F Battle Card'}</Text>
            <View style={[styles.battleBox, { borderColor: colors.emerald + '20' }]}>
              <Text style={[styles.battleLabel, { color: colors.emerald }]}>Opening Move</Text>
              <Text style={styles.battleText}>{profile.opener}</Text>
            </View>
            <View style={[styles.battleBox, { borderColor: colors.blue + '20' }]}>
              <Text style={[styles.battleLabel, { color: colors.blue }]}>Objection Handler</Text>
              <Text style={styles.battleText}>{profile.objection}</Text>
            </View>
            <View style={[styles.battleBox, { borderColor: colors.amber + '20' }]}>
              <Text style={[styles.battleLabel, { color: colors.amber }]}>Closing Strategy</Text>
              <Text style={styles.battleText}>{profile.closer}</Text>
            </View>
          </Card>
        </>
      )}
      {!contact && <Text style={styles.empty}>Select a contact above to view intel</Text>}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  chipScroll: { marginBottom: 4 },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: font.sm, fontWeight: '600', color: colors.textMuted },
  contactName: { fontSize: font.lg, fontWeight: '700', color: colors.text },
  contactSub: { fontSize: font.sm, color: colors.textMuted, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  notes: { fontSize: font.sm, color: colors.textSecondary, lineHeight: 20 },
  projRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  projName: { fontSize: font.sm, color: colors.textSecondary },
  projValue: { fontSize: font.sm, color: colors.textMuted, fontFamily: 'monospace' },
  personality: { fontSize: font.lg, fontWeight: '700' },
  doItem: { fontSize: font.sm, color: colors.textSecondary, lineHeight: 22 },
  dontItem: { fontSize: font.sm, color: colors.textMuted, lineHeight: 22 },
  battleTitle: { fontSize: font.md, fontWeight: '700', color: colors.text, marginBottom: 12 },
  battleBox: { borderWidth: 1, borderRadius: radius.md, padding: 12, marginBottom: 8 },
  battleLabel: { fontSize: 9, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  battleText: { fontSize: font.sm, color: colors.textSecondary, lineHeight: 20 },
  empty: { textAlign: 'center', color: colors.textTiny, marginTop: 60, fontSize: font.md },
})
