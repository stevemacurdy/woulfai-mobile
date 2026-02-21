#!/usr/bin/env node
/**
 * WoulfAI — REACT NATIVE MOBILE APP
 * Solo Salesman Agent — Full Expo Project
 *
 * 7 Tabs: Pipeline · Intel · Expenses · Mentor · Commissions · CRM · Recording
 * Shared state via React Context (mirrors web app useState architecture)
 * Native audio recording via expo-av
 * Dark theme matching web UI (#06080D / #0A0E15)
 *
 * SETUP:
 *   1. node react-native-app.js        (generates project files)
 *   2. cd woulfai-mobile
 *   3. npm install
 *   4. npx expo start                  (scan QR with Expo Go app)
 *
 * REQUIRES: Node 18+, Expo Go app on your phone
 */
const fs = require('fs');
const path = require('path');
let installed = 0;
const ROOT = path.join(process.cwd(), 'woulfai-mobile');

function write(rel, content) {
  const fp = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, content);
  console.log('  + ' + rel);
  installed++;
}

console.log('');
console.log('  ╔══════════════════════════════════════════════════════════════╗');
console.log('  ║  WOULFAI MOBILE — React Native / Expo                       ║');
console.log('  ║  Solo Salesman Agent — 7 Modules                            ║');
console.log('  ╚══════════════════════════════════════════════════════════════╝');
console.log('');

// ============================================================
// PACKAGE.JSON
// ============================================================
write('package.json', JSON.stringify({
  name: 'woulfai-mobile',
  version: '1.0.0',
  main: 'expo-router/entry',
  scripts: {
    start: 'expo start',
    android: 'expo start --android',
    ios: 'expo start --ios',
    web: 'expo start --web',
  },
  dependencies: {
    'expo': '~52.0.0',
    'expo-av': '~15.0.0',
    'expo-camera': '~16.0.0',
    'expo-file-system': '~18.0.0',
    'expo-image-picker': '~16.0.0',
    'expo-router': '~4.0.0',
    'expo-status-bar': '~2.0.0',
    'expo-haptics': '~14.0.0',
    'react': '18.3.1',
    'react-native': '0.76.6',
    'react-native-gesture-handler': '~2.20.2',
    'react-native-reanimated': '~3.16.0',
    'react-native-safe-area-context': '4.12.0',
    'react-native-screens': '~4.4.0',
    '@expo/vector-icons': '~14.0.0',
    'react-native-svg': '~15.8.0',
  },
  devDependencies: {
    '@babel/core': '^7.25.0',
    '@types/react': '~18.3.0',
    'typescript': '~5.3.0',
  },
  private: true,
}, null, 2));

// ============================================================
// APP.JSON (Expo config)
// ============================================================
write('app.json', JSON.stringify({
  expo: {
    name: 'WoulfAI',
    slug: 'woulfai-mobile',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    scheme: 'woulfai',
    userInterfaceStyle: 'dark',
    newArchEnabled: true,
    splash: {
      backgroundColor: '#06080D',
      resizeMode: 'contain',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.woulfai.mobile',
      infoPlist: {
        NSMicrophoneUsageDescription: 'WoulfAI needs microphone access to record sales meetings.',
        NSCameraUsageDescription: 'WoulfAI needs camera access to capture receipt photos.',
      },
    },
    android: {
      adaptiveIcon: { backgroundColor: '#06080D' },
      package: 'com.woulfai.mobile',
      permissions: ['RECORD_AUDIO', 'CAMERA'],
    },
    plugins: ['expo-router', 'expo-av', 'expo-camera', 'expo-image-picker'],
  },
}, null, 2));

// ============================================================
// TSCONFIG
// ============================================================
write('tsconfig.json', JSON.stringify({
  extends: 'expo/tsconfig.base',
  compilerOptions: {
    strict: true,
    paths: { '@/*': ['./*'] },
  },
  include: ['**/*.ts', '**/*.tsx', '.expo/types/**/*.ts', 'expo-env.d.ts'],
}, null, 2));

// ============================================================
// BABEL CONFIG
// ============================================================
write('babel.config.js', `module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'],
  };
};
`);

// ============================================================
// PLACEHOLDER ASSETS
// ============================================================
// Create a minimal 1x1 PNG for icon/splash (real assets added later)
const PNG_1x1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets/icon.png'), PNG_1x1);
fs.writeFileSync(path.join(ROOT, 'assets/splash.png'), PNG_1x1);
fs.writeFileSync(path.join(ROOT, 'assets/adaptive-icon.png'), PNG_1x1);
console.log('  + assets/ (icon, splash placeholders)');

// ============================================================
// TYPES — Shared across all screens
// ============================================================
write('types/index.ts', `export type Stage = 'lead' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost'
export type ExpenseCategory = 'mileage' | 'meals' | 'lodging' | 'supplies' | 'other'
export type PersonalityType = 'driver' | 'analytical' | 'expressive' | 'amiable'
export type Sentiment = 'positive' | 'neutral' | 'cautious'

export interface Contact {
  id: string; name: string; company: string; title: string; email: string; phone: string;
  personality: PersonalityType; notes: string; lastContact: string;
}

export interface MentorEntry {
  id: string; date: string; wantedProposal: boolean | null; gaveGoAhead: boolean | null;
  modifications: string; concerns: string; nextSteps: string; sentiment: Sentiment;
}

export interface HistoryEntry { date: string; action: string; details: string }

export interface Project {
  id: string; contactId: string; name: string; value: number; stage: Stage;
  probability: number; expectedClose: string; description: string;
  mentorNotes: MentorEntry[]; history: HistoryEntry[]; createdAt: string;
}

export interface Expense {
  id: string; date: string; category: ExpenseCategory; amount: number;
  description: string; miles?: number; receiptUri?: string; projectId?: string;
  submitted: boolean;
}

export interface CommissionParams {
  model: 'percent_gross' | 'base_plus_commission' | 'tiered';
  baseSalary: number; commissionRate: number;
  tier2Rate: number; tier2Threshold: number;
}

export interface Recording {
  id: string; date: string; duration: number; transcript: string;
  audioUri?: string; projectId?: string; contactId?: string;
  analysis?: TranscriptAnalysis; status: 'draft' | 'finalized';
}

export interface TranscriptAnalysis {
  summary: string;
  actionItems: { task: string; assignee: string; deadline: string; priority: 'high' | 'medium' | 'low' }[];
  mentorAnswers: { wantedProposal: boolean | null; gaveGoAhead: boolean | null; modifications: string; concerns: string; nextSteps: string; sentiment: Sentiment };
  personalitySignals: { type: string; confidence: number; signals: string[] };
  keyTopics: string[];
}
`);

// ============================================================
// THEME — Colors, spacing, typography
// ============================================================
write('theme/index.ts', `export const colors = {
  bg: '#06080D',
  card: '#0A0E15',
  border: 'rgba(255,255,255,0.05)',
  borderLight: 'rgba(255,255,255,0.1)',
  text: '#FFFFFF',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  textTiny: '#4B5563',
  blue: '#3B82F6',
  blueLight: '#60A5FA',
  blueDim: 'rgba(59,130,246,0.1)',
  emerald: '#10B981',
  emeraldDim: 'rgba(16,185,129,0.1)',
  amber: '#F59E0B',
  amberDim: 'rgba(245,158,11,0.1)',
  rose: '#EF4444',
  roseDim: 'rgba(239,68,68,0.1)',
  purple: '#A855F7',
  purpleDim: 'rgba(168,85,247,0.1)',
}

export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24,
}

export const radius = {
  sm: 8, md: 12, lg: 16, xl: 20,
}

export const font = {
  xs: 10, sm: 12, md: 14, lg: 16, xl: 20, xxl: 24,
  mono: 'monospace',
}
`);

// ============================================================
// SEED DATA
// ============================================================
write('data/seed.ts', `import type { Contact, Project, Expense, CommissionParams } from '@/types'

export const CONTACTS_SEED: Contact[] = [
  { id: 'c1', name: 'Diana Reeves', company: 'Apex Manufacturing', title: 'VP Operations', email: 'diana@apexmfg.com', phone: '(801) 555-0142', personality: 'driver', notes: 'Decisive, wants ROI numbers upfront. Prefers short meetings.', lastContact: '2026-02-15' },
  { id: 'c2', name: 'Robert Fung', company: 'Cascade Logistics', title: 'Director of IT', email: 'rfung@cascadelog.com', phone: '(801) 555-0287', personality: 'analytical', notes: 'Needs detailed specs and compliance documentation.', lastContact: '2026-02-14' },
  { id: 'c3', name: 'Samira Khan', company: 'Ridgeline Partners', title: 'COO', email: 'samira@ridgelinep.com', phone: '(385) 555-0199', personality: 'expressive', notes: 'Relationship-driven. Loves vision and big-picture storytelling.', lastContact: '2026-02-12' },
  { id: 'c4', name: 'Brett Holloway', company: 'Westfield Supply Co', title: 'Procurement Manager', email: 'bholloway@westfield.co', phone: '(801) 555-0334', personality: 'amiable', notes: 'Consensus builder. Will need to loop in his team.', lastContact: '2026-02-16' },
  { id: 'c5', name: 'Elena Torres', company: 'Northstar Distribution', title: 'CEO', email: 'elena@northstardist.com', phone: '(385) 555-0411', personality: 'driver', notes: 'Fast-paced, direct. Wants competitive comparison.', lastContact: '2026-02-10' },
  { id: 'c6', name: 'Marcus Lee', company: 'Summit Fabrication', title: 'Plant Manager', email: 'mlee@summitfab.com', phone: '(801) 555-0523', personality: 'analytical', notes: 'New lead from trade show. Interested in warehouse automation.', lastContact: '2026-02-17' },
]

export const PROJECTS_SEED: Project[] = [
  { id: 'p1', contactId: 'c1', name: 'Apex Warehouse Automation', value: 75000, stage: 'proposal', probability: 70, expectedClose: '2026-03-15', description: 'Full warehouse racking + conveyor system for 45K sqft facility', mentorNotes: [], history: [{ date: '2026-02-10', action: 'Site visit', details: 'Toured facility, identified 3 zones' }], createdAt: '2026-01-20' },
  { id: 'p2', contactId: 'c2', name: 'Cascade 3PL Portal', value: 45000, stage: 'negotiation', probability: 85, expectedClose: '2026-02-28', description: 'Custom 3PL customer portal with NetSuite integration', mentorNotes: [], history: [{ date: '2026-02-14', action: 'Contract review', details: 'Legal reviewing MSA' }], createdAt: '2026-01-15' },
  { id: 'p3', contactId: 'c3', name: 'Ridgeline Digital Transform', value: 120000, stage: 'qualification', probability: 30, expectedClose: '2026-05-01', description: 'Enterprise-wide digital transformation: ERP + WMS + AI agents', mentorNotes: [], history: [{ date: '2026-02-12', action: 'Discovery call', details: 'High interest, budget needs board approval' }], createdAt: '2026-02-01' },
  { id: 'p4', contactId: 'c4', name: 'Westfield Inventory System', value: 22000, stage: 'lead', probability: 25, expectedClose: '2026-04-15', description: 'Inventory management upgrade from legacy Excel', mentorNotes: [], history: [{ date: '2026-02-16', action: 'Initial call', details: 'Warm referral from Elena Torres' }], createdAt: '2026-02-16' },
  { id: 'p5', contactId: 'c5', name: 'Northstar Racking Phase 2', value: 38000, stage: 'closed_won', probability: 100, expectedClose: '2026-02-10', description: 'Phase 2 expansion of existing pallet racking', mentorNotes: [], history: [{ date: '2026-02-10', action: 'Contract signed', details: 'PO received, install March 1' }], createdAt: '2025-12-01' },
  { id: 'p6', contactId: 'c6', name: 'Summit Mezzanine Install', value: 55000, stage: 'lead', probability: 15, expectedClose: '2026-06-01', description: 'Mezzanine installation for vertical storage expansion', mentorNotes: [], history: [{ date: '2026-02-17', action: 'Trade show contact', details: 'Met at Industrial Expo' }], createdAt: '2026-02-17' },
]

export const EXPENSES_SEED: Expense[] = [
  { id: 'e1', date: '2026-02-10', category: 'mileage', amount: 34.80, description: 'Drive to Apex site visit', miles: 52, projectId: 'p1', submitted: false },
  { id: 'e2', date: '2026-02-12', category: 'meals', amount: 47.50, description: 'Lunch with Samira Khan', projectId: 'p3', submitted: false },
  { id: 'e3', date: '2026-02-14', category: 'mileage', amount: 24.00, description: 'Drive to Cascade office', miles: 36, projectId: 'p2', submitted: false },
  { id: 'e4', date: '2026-02-16', category: 'supplies', amount: 125.00, description: 'Presentation materials + binding', submitted: false },
  { id: 'e5', date: '2026-02-17', category: 'lodging', amount: 189.00, description: 'Hotel for Industrial Expo', submitted: false },
]

export const DEFAULT_COMMISSION: CommissionParams = {
  model: 'percent_gross', baseSalary: 0, commissionRate: 8, tier2Rate: 12, tier2Threshold: 500000,
}
`);

// ============================================================
// APP STATE — Context provider with all shared state
// ============================================================
write('context/AppState.tsx', `import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import type { Contact, Project, Expense, CommissionParams, MentorEntry, Recording } from '@/types'
import { CONTACTS_SEED, PROJECTS_SEED, EXPENSES_SEED, DEFAULT_COMMISSION } from '@/data/seed'

interface AppState {
  contacts: Contact[]
  projects: Project[]
  expenses: Expense[]
  commParams: CommissionParams
  recordings: Recording[]
  // Derived
  openProjects: Project[]
  wonProjects: Project[]
  totalPipeline: number
  weightedPipeline: number
  totalClosed: number
  totalExpenses: number
  totalMiles: number
  commission: number
  projectedEarnings: number
  // Actions
  updateProject: (id: string, updates: Partial<Project>) => void
  addMentorNote: (projectId: string, note: MentorEntry) => void
  addExpense: (expense: Expense) => void
  submitExpenses: () => void
  setCommParams: (params: CommissionParams) => void
  addRecording: (rec: Recording) => void
  getContact: (id: string) => Contact | undefined
}

const Ctx = createContext<AppState>({} as AppState)
export const useApp = () => useContext(Ctx)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [contacts] = useState<Contact[]>(CONTACTS_SEED)
  const [projects, setProjects] = useState<Project[]>(PROJECTS_SEED)
  const [expenses, setExpenses] = useState<Expense[]>(EXPENSES_SEED)
  const [commParams, setCommParams] = useState<CommissionParams>(DEFAULT_COMMISSION)
  const [recordings, setRecordings] = useState<Recording[]>([])

  const getContact = useCallback((id: string) => contacts.find(c => c.id === id), [contacts])

  const openProjects = useMemo(() => projects.filter(p => !['closed_won', 'closed_lost'].includes(p.stage)), [projects])
  const wonProjects = useMemo(() => projects.filter(p => p.stage === 'closed_won'), [projects])
  const totalPipeline = useMemo(() => openProjects.reduce((s, p) => s + p.value, 0), [openProjects])
  const weightedPipeline = useMemo(() => openProjects.reduce((s, p) => s + p.value * p.probability / 100, 0), [openProjects])
  const totalClosed = useMemo(() => wonProjects.reduce((s, p) => s + p.value, 0), [wonProjects])
  const totalExpenses = useMemo(() => expenses.filter(e => !e.submitted).reduce((s, e) => s + e.amount, 0), [expenses])
  const totalMiles = useMemo(() => expenses.filter(e => e.category === 'mileage' && !e.submitted).reduce((s, e) => s + (e.miles || 0), 0), [expenses])

  const commission = useMemo(() => {
    const { model, baseSalary, commissionRate, tier2Rate, tier2Threshold } = commParams
    if (model === 'percent_gross') return totalClosed * (commissionRate / 100)
    if (model === 'base_plus_commission') return baseSalary + totalClosed * (commissionRate / 100)
    if (totalClosed <= tier2Threshold) return baseSalary + totalClosed * (commissionRate / 100)
    return baseSalary + tier2Threshold * (commissionRate / 100) + (totalClosed - tier2Threshold) * (tier2Rate / 100)
  }, [commParams, totalClosed])

  const projectedEarnings = useMemo(() => commission + weightedPipeline * (commParams.commissionRate / 100), [commission, weightedPipeline, commParams])

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? {
      ...p, ...updates,
      history: [...p.history, { date: new Date().toISOString().slice(0, 10), action: 'Updated', details: Object.keys(updates).join(', ') }],
    } : p))
  }, [])

  const addMentorNote = useCallback((projectId: string, note: MentorEntry) => {
    setProjects(prev => prev.map(p => p.id === projectId ? {
      ...p,
      mentorNotes: [...p.mentorNotes, note],
      history: [...p.history, { date: note.date, action: 'Sales Mentor', details: 'Post-call analysis recorded' }],
      probability: note.gaveGoAhead ? Math.min(p.probability + 15, 95) : note.sentiment === 'cautious' ? Math.max(p.probability - 10, 5) : p.probability,
      stage: note.gaveGoAhead && p.stage === 'proposal' ? 'negotiation' : note.wantedProposal && p.stage === 'qualification' ? 'proposal' : p.stage,
    } : p))
  }, [])

  const addExpense = useCallback((expense: Expense) => setExpenses(prev => [...prev, expense]), [])
  const submitExpenses = useCallback(() => setExpenses(prev => prev.map(e => ({ ...e, submitted: true }))), [])
  const addRecording = useCallback((rec: Recording) => setRecordings(prev => [rec, ...prev]), [])

  return (
    <Ctx.Provider value={{
      contacts, projects, expenses, commParams, recordings,
      openProjects, wonProjects, totalPipeline, weightedPipeline, totalClosed, totalExpenses, totalMiles, commission, projectedEarnings,
      updateProject, addMentorNote, addExpense, submitExpenses, setCommParams, addRecording, getContact,
    }}>
      {children}
    </Ctx.Provider>
  )
}
`);

// ============================================================
// SHARED COMPONENTS
// ============================================================
write('components/Card.tsx', `import React from 'react'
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
`);

write('components/Badge.tsx', `import React from 'react'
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
`);

write('components/KPI.tsx', `import React from 'react'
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
`);

write('components/SectionLabel.tsx', `import React from 'react'
import { Text, StyleSheet } from 'react-native'
import { colors, font } from '@/theme'

export default function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.text}>{children}</Text>
}

const styles = StyleSheet.create({
  text: { fontSize: 9, color: colors.textMuted, textTransform: 'uppercase', fontWeight: '600', letterSpacing: 0.5, marginBottom: 8 },
})
`);

// ============================================================
// EXPO ROUTER — Layout + Tabs
// ============================================================
write('app/_layout.tsx', `import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { AppProvider } from '@/context/AppState'
import { colors } from '@/theme'

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        contentStyle: { backgroundColor: colors.bg },
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="project/[id]" options={{ title: 'Project Details', presentation: 'modal' }} />
        <Stack.Screen name="contact/[id]" options={{ title: 'Contact Intel', presentation: 'modal' }} />
      </Stack>
    </AppProvider>
  )
}
`);

write('app/(tabs)/_layout.tsx', `import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { colors, font } from '@/theme'

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border, height: 85, paddingBottom: 28, paddingTop: 8 },
      tabBarActiveTintColor: colors.blue,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarLabelStyle: { fontSize: font.xs, fontWeight: '600' },
      headerStyle: { backgroundColor: colors.bg },
      headerTintColor: colors.text,
      headerTitleStyle: { fontWeight: '700' },
    }}>
      <Tabs.Screen name="index" options={{
        title: 'Pipeline',
        tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="intel" options={{
        title: 'Intel',
        tabBarIcon: ({ color, size }) => <Ionicons name="bulb-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="record" options={{
        title: 'Record',
        tabBarIcon: ({ color, size }) => <Ionicons name="mic-outline" size={22} color={color} />,
      }} />
      <Tabs.Screen name="expenses" options={{
        title: 'Expenses',
        tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="mentor" options={{
        title: 'Mentor',
        tabBarIcon: ({ color, size }) => <Ionicons name="school-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="money" options={{
        title: 'Earnings',
        tabBarIcon: ({ color, size }) => <Ionicons name="cash-outline" size={size} color={color} />,
      }} />
    </Tabs>
  )
}
`);

// ============================================================
// TAB 1: PIPELINE
// ============================================================
write('app/(tabs)/index.tsx', `import React from 'react'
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
`);

// ============================================================
// TAB 2: SALES INTEL
// ============================================================
write('app/(tabs)/intel.tsx', `import React, { useState } from 'react'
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
    opener: 'Lead with ROI: "Here\\'s what this does for your bottom line in 90 days."',
    objection: 'Counter with speed-to-value: "Every week without this costs you $X."',
    closer: 'Direct: "Shall I draft the SOW for your review by Friday?"',
  },
  analytical: { label: 'Analytical', color: colors.blue,
    dos: ['Provide detailed data and specs', 'Give time to process', 'Follow up in writing', 'Be factual'],
    donts: ['Rush them to decide', 'Be vague or emotional', 'Skip the fine print', 'Use high-pressure tactics'],
    opener: 'Open with data: "I\\'ve prepared a detailed comparison."',
    objection: 'Have backup docs ready: "Great question — here\\'s the spec sheet."',
    closer: 'Summary: "We\\'ve covered all criteria — here\\'s the decision matrix."',
  },
  expressive: { label: 'Expressive', color: colors.amber,
    dos: ['Share the big-picture vision', 'Be enthusiastic', 'Use storytelling', 'Acknowledge their ideas'],
    donts: ['Focus only on spreadsheets', 'Be monotone', 'Ignore their input', 'Be overly formal'],
    opener: 'Start with vision: "Imagine what your operation looks like in 6 months."',
    objection: 'Gently redirect: "I love that — let\\'s capture it and nail down next steps."',
    closer: 'Vision: "Let\\'s make this happen — what does your ideal kickoff look like?"',
  },
  amiable: { label: 'Amiable', color: colors.emerald,
    dos: ['Build personal rapport', 'Include their team', 'Be patient', 'Provide reassurance'],
    donts: ['Be aggressive', 'Force quick decisions', 'Ignore concerns', 'Criticize their process'],
    opener: 'Begin with check-in: "How\\'s the team doing? I want this to work for everyone."',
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
            <SectionLabel>{'\\u2713 DO'}</SectionLabel>
            {profile.dos.map((d, i) => <Text key={i} style={styles.doItem}>{'  \\u2022  ' + d}</Text>)}
            <View style={{ height: 12 }} />
            <SectionLabel>{'\\u2717 DON\\'T'}</SectionLabel>
            {profile.donts.map((d, i) => <Text key={i} style={styles.dontItem}>{'  \\u2022  ' + d}</Text>)}
          </Card>

          {/* Battle Card */}
          <Card>
            <Text style={styles.battleTitle}>{'\\u2694\\uFE0F Battle Card'}</Text>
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
`);

// ============================================================
// TAB 3: RECORD (Audio + Transcription)
// ============================================================
write('app/(tabs)/record.tsx', `import React, { useState, useRef, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native'
import { Audio } from 'expo-av'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'

export default function RecordScreen() {
  const { openProjects, contacts, getContact, addRecording, addMentorNote } = useApp()
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused' | 'stopped'>('idle')
  const [duration, setDuration] = useState(0)
  const [projectId, setProjectId] = useState<string | null>(null)
  const [transcript, setTranscript] = useState('')
  const [audioUri, setAudioUri] = useState<string | null>(null)

  const recordingRef = useRef<Audio.Recording | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const soundRef = useRef<Audio.Sound | null>(null)
  const [playing, setPlaying] = useState(false)

  const fmtTime = (s: number) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')

  useEffect(() => {
    if (status === 'recording') {
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [status])

  const startRecording = async () => {
    try {
      const perm = await Audio.requestPermissionsAsync()
      if (!perm.granted) { Alert.alert('Permission Required', 'Microphone access is needed to record meetings.'); return }

      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true })
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY)
      recordingRef.current = recording
      setStatus('recording')
      setDuration(0)
      setTranscript('')
      setAudioUri(null)
    } catch (err) {
      Alert.alert('Error', 'Failed to start recording')
    }
  }

  const stopRecording = async () => {
    if (!recordingRef.current) return
    try {
      await recordingRef.current.stopAndUnloadAsync()
      const uri = recordingRef.current.getURI()
      setAudioUri(uri)
      recordingRef.current = null
      setStatus('stopped')
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false })
      // In production: send audio to Deepgram/Whisper for transcription
      setTranscript('[Recording captured — ' + fmtTime(duration) + ']\\n\\nTo enable live transcription:\\n1. Connect Deepgram or Whisper API\\n2. Audio file saved locally for upload\\n\\nYou can manually enter notes below, or the AI will transcribe when connected.')
    } catch (err) {
      Alert.alert('Error', 'Failed to stop recording')
    }
  }

  const playAudio = async () => {
    if (!audioUri) return
    if (playing && soundRef.current) {
      await soundRef.current.stopAsync()
      setPlaying(false)
      return
    }
    const { sound } = await Audio.Sound.createAsync({ uri: audioUri })
    soundRef.current = sound
    sound.setOnPlaybackStatusUpdate((s: any) => { if (s.didJustFinish) setPlaying(false) })
    await sound.playAsync()
    setPlaying(true)
  }

  const finalize = () => {
    addRecording({
      id: 'rec-' + Date.now(), date: new Date().toISOString().slice(0, 10),
      duration, transcript, audioUri: audioUri || undefined,
      projectId: projectId || undefined, status: 'finalized',
    })
    Alert.alert('Saved', 'Recording finalized and stored.')
    setStatus('idle')
    setTranscript('')
    setAudioUri(null)
    setDuration(0)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Project selector */}
      <Card>
        <SectionLabel>Link to Project (optional)</SectionLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            <TouchableOpacity onPress={() => setProjectId(null)} style={[styles.chip, !projectId && styles.chipActive]}>
              <Text style={[styles.chipText, !projectId && { color: colors.text }]}>None</Text>
            </TouchableOpacity>
            {openProjects.map(p => (
              <TouchableOpacity key={p.id} onPress={() => setProjectId(p.id)}
                style={[styles.chip, projectId === p.id && styles.chipActive]}>
                <Text style={[styles.chipText, projectId === p.id && { color: colors.text }]}>{p.name.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </Card>

      {/* Recorder */}
      <Card highlight={status === 'recording' ? colors.rose : undefined}>
        <View style={styles.recorderCenter}>
          {status === 'idle' ? (
            <TouchableOpacity onPress={startRecording} style={styles.recordBtn}>
              <View style={styles.recordDot} />
              <Text style={styles.recordLabel}>Record Meeting</Text>
            </TouchableOpacity>
          ) : status === 'recording' ? (
            <>
              <View style={styles.liveRow}>
                <View style={styles.pulseDot} />
                <Text style={styles.timer}>{fmtTime(duration)}</Text>
                <Text style={styles.liveLabel}>RECORDING</Text>
              </View>
              {/* Waveform placeholder */}
              <View style={styles.waveRow}>
                {Array.from({ length: 30 }).map((_, i) => (
                  <View key={i} style={[styles.waveBar, { height: 8 + Math.random() * 32, opacity: 0.5 + Math.random() * 0.5 }]} />
                ))}
              </View>
              <TouchableOpacity onPress={stopRecording} style={styles.stopBtn}>
                <Ionicons name="stop" size={20} color={colors.text} />
                <Text style={styles.stopLabel}>Stop & Analyze</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.liveRow}>
                <Ionicons name="checkmark-circle" size={20} color={colors.emerald} />
                <Text style={styles.timer}>{fmtTime(duration)}</Text>
                <Text style={[styles.liveLabel, { color: colors.emerald }]}>CAPTURED</Text>
              </View>
              {audioUri && (
                <TouchableOpacity onPress={playAudio} style={styles.playBtn}>
                  <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors.blue} />
                  <Text style={styles.playLabel}>{playing ? 'Pause' : 'Play Recording'}</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Card>

      {/* Transcript / Notes */}
      {status === 'stopped' && (
        <>
          <Card>
            <SectionLabel>Transcript / Notes</SectionLabel>
            <TextInput
              value={transcript}
              onChangeText={setTranscript}
              multiline
              style={styles.transcriptInput}
              placeholderTextColor={colors.textTiny}
              placeholder="Enter or paste meeting notes here..."
            />
          </Card>

          <View style={styles.actionRow}>
            <TouchableOpacity onPress={finalize} style={styles.finalizeBtn}>
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.finalizeBtnText}>Finalize & Store</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setStatus('idle'); setTranscript(''); setAudioUri(null) }} style={styles.discardBtn}>
              <Text style={styles.discardText}>Discard</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: font.sm, fontWeight: '600', color: colors.textMuted },
  recorderCenter: { alignItems: 'center', paddingVertical: 8 },
  recordBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.rose, paddingHorizontal: 28, paddingVertical: 16, borderRadius: radius.xl },
  recordDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff' },
  recordLabel: { fontSize: font.md, fontWeight: '700', color: '#fff' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  pulseDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.rose },
  timer: { fontSize: font.xxl, fontWeight: '700', fontFamily: 'monospace', color: colors.text },
  liveLabel: { fontSize: font.xs, fontWeight: '700', color: colors.rose, letterSpacing: 1 },
  waveRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 48, marginBottom: 16 },
  waveBar: { width: 4, backgroundColor: colors.rose, borderRadius: 2 },
  stopBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: radius.md },
  stopLabel: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  playBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.blueDim, paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.md, marginTop: 8 },
  playLabel: { fontSize: font.sm, fontWeight: '600', color: colors.blue },
  transcriptInput: { color: colors.textSecondary, fontSize: font.sm, lineHeight: 22, minHeight: 160, textAlignVertical: 'top', backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },
  actionRow: { flexDirection: 'row', gap: spacing.sm },
  finalizeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.emerald, paddingVertical: 14, borderRadius: radius.md },
  finalizeBtnText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  discardBtn: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.05)' },
  discardText: { fontSize: font.sm, color: colors.textMuted, fontWeight: '600' },
})
`);

// ============================================================
// TAB 4: EXPENSES
// ============================================================
write('app/(tabs)/expenses.tsx', `import React, { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import KPI from '@/components/KPI'
import Badge from '@/components/Badge'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'
import type { ExpenseCategory } from '@/types'

const IRS_RATE = 0.67
const CATS: { key: ExpenseCategory; label: string; icon: string }[] = [
  { key: 'mileage', label: 'Mileage', icon: 'car-outline' },
  { key: 'meals', label: 'Meals', icon: 'restaurant-outline' },
  { key: 'lodging', label: 'Lodging', icon: 'bed-outline' },
  { key: 'supplies', label: 'Supplies', icon: 'cube-outline' },
  { key: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
]

const fmtd = (n: number) => '$' + n.toFixed(2)

export default function ExpensesScreen() {
  const { expenses, totalExpenses, totalMiles, projects, addExpense, submitExpenses } = useApp()
  const [category, setCategory] = useState<ExpenseCategory>('mileage')
  const [amount, setAmount] = useState('')
  const [miles, setMiles] = useState('')
  const [desc, setDesc] = useState('')
  const [receiptUri, setReceiptUri] = useState<string | null>(null)

  const unsubmitted = expenses.filter(e => !e.submitted)

  const handleAdd = () => {
    if (!desc.trim()) { Alert.alert('Required', 'Please add a description'); return }
    const amt = category === 'mileage' ? (parseInt(miles) || 0) * IRS_RATE : parseFloat(amount) || 0
    addExpense({
      id: 'e-' + Date.now(), date: new Date().toISOString().slice(0, 10),
      category, amount: amt, description: desc, miles: parseInt(miles) || undefined,
      receiptUri: receiptUri || undefined, submitted: false,
    })
    setAmount(''); setMiles(''); setDesc(''); setReceiptUri(null)
  }

  const pickReceipt = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 })
    if (!result.canceled && result.assets[0]) setReceiptUri(result.assets[0].uri)
  }

  const handleSendoff = () => {
    Alert.alert('Monthly Send-off', 'Send ' + unsubmitted.length + ' expenses (' + fmtd(totalExpenses) + ') to CFO/Accounting?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Send', onPress: submitExpenses },
    ])
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.kpiRow}>
        <KPI label="Unreported" value={fmtd(totalExpenses)} color={colors.amber} />
        <KPI label="Miles" value={totalMiles.toString()} color={colors.blue} />
      </View>

      {/* Add form */}
      <Card>
        <SectionLabel>Add Expense</SectionLabel>
        {/* Category picker */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          <View style={styles.chipRow}>
            {CATS.map(c => (
              <TouchableOpacity key={c.key} onPress={() => setCategory(c.key)}
                style={[styles.chip, category === c.key && styles.chipActive]}>
                <Ionicons name={c.icon as any} size={14} color={category === c.key ? '#fff' : colors.textMuted} />
                <Text style={[styles.chipText, category === c.key && { color: '#fff' }]}>{c.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {category === 'mileage' ? (
          <View style={styles.inputRow}>
            <TextInput value={miles} onChangeText={setMiles} keyboardType="numeric" placeholder="Miles driven"
              placeholderTextColor={colors.textTiny} style={[styles.input, { flex: 1 }]} />
            <Text style={styles.rateNote}>{fmtd(IRS_RATE)}/mi</Text>
          </View>
        ) : (
          <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="Amount ($)"
            placeholderTextColor={colors.textTiny} style={styles.input} />
        )}

        <TextInput value={desc} onChangeText={setDesc} placeholder="Description" placeholderTextColor={colors.textTiny} style={[styles.input, { marginTop: 8 }]} />

        <View style={styles.bottomRow}>
          <TouchableOpacity onPress={pickReceipt} style={styles.receiptBtn}>
            <Ionicons name="camera-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.receiptText}>{receiptUri ? 'Receipt captured' : 'Snap Receipt'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleAdd} style={styles.addBtn}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Send-off */}
      {unsubmitted.length > 0 && (
        <TouchableOpacity onPress={handleSendoff} style={styles.sendoffBtn}>
          <Ionicons name="send-outline" size={16} color="#fff" />
          <Text style={styles.sendoffText}>Monthly Send-off ({unsubmitted.length} items · {fmtd(totalExpenses)})</Text>
        </TouchableOpacity>
      )}

      {/* Expense list */}
      <Card>
        <SectionLabel>Recent Expenses</SectionLabel>
        {expenses.slice().reverse().slice(0, 15).map(e => (
          <View key={e.id} style={styles.expRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.expDesc}>{e.description}</Text>
              <Text style={styles.expMeta}>{e.date} · {e.category}{e.miles ? ' · ' + e.miles + ' mi' : ''}</Text>
            </View>
            <Text style={styles.expAmount}>{fmtd(e.amount)}</Text>
            <Badge label={e.submitted ? 'Sent' : 'Pending'}
              color={e.submitted ? colors.emerald : colors.amber}
              bg={e.submitted ? colors.emeraldDim : colors.amberDim} />
          </View>
        ))}
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  kpiRow: { flexDirection: 'row', gap: spacing.sm },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: font.sm, fontWeight: '600', color: colors.textMuted },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: font.sm },
  rateNote: { fontSize: font.xs, color: colors.textMuted },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  receiptBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed', borderRadius: radius.sm },
  receiptText: { fontSize: font.sm, color: colors.textSecondary },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blue, paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.sm },
  addBtnText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  sendoffBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.emerald, paddingVertical: 14, borderRadius: radius.md },
  sendoffText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  expRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  expDesc: { fontSize: font.sm, color: colors.textSecondary },
  expMeta: { fontSize: font.xs, color: colors.textTiny, marginTop: 2 },
  expAmount: { fontSize: font.sm, fontWeight: '700', fontFamily: 'monospace', color: colors.text, marginRight: 8 },
})
`);

// ============================================================
// TAB 5: MENTOR
// ============================================================
write('app/(tabs)/mentor.tsx', `import React, { useState } from 'react'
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
          <Text style={{ fontSize: 20 }}>{'\\uD83E\\uDDE0'}</Text>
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
`);

// ============================================================
// TAB 6: COMMISSIONS / EARNINGS
// ============================================================
write('app/(tabs)/money.tsx', `import React from 'react'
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
`);

// ============================================================
// PROJECT DETAIL MODAL (drill-down from Pipeline)
// ============================================================
write('app/project/[id].tsx', `import React, { useState } from 'react'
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
`);

// ============================================================
// README
// ============================================================
write('README.md', `# WoulfAI Mobile — Solo Salesman Agent

React Native / Expo app for the WoulfAI Solo Salesman.

## Quick Start

\`\`\`bash
cd woulfai-mobile
npm install
npx expo start
\`\`\`

Scan the QR code with **Expo Go** (iOS/Android).

## Tabs
| Tab | Description |
|-----|-------------|
| Pipeline | Kanban by stage, tap to edit, KPIs |
| Intel | Personality profiles, battle cards, DO/DON'T |
| Record | Native audio recording, transcription |
| Expenses | Mileage, receipt camera, monthly send-off |
| Mentor | Post-call analysis, auto-updates pipeline |
| Earnings | Commission calculator, projected earnings |

## Project Structure
\`\`\`
app/
  (tabs)/           # Tab screens
    index.tsx       # Pipeline
    intel.tsx       # Sales Intel
    record.tsx      # Audio Recording
    expenses.tsx    # Expense Tracker
    mentor.tsx      # Sales Mentor
    money.tsx       # Commissions
  project/[id].tsx  # Project detail modal
  contact/[id].tsx  # Contact detail modal
components/         # Shared UI components
context/            # AppState (React Context)
data/               # Seed data
theme/              # Colors, spacing, typography
types/              # TypeScript types
\`\`\`

## Building for App Store
\`\`\`bash
npx expo prebuild
npx expo run:ios       # Requires Mac + Xcode
npx expo run:android   # Requires Android Studio
\`\`\`

Or use EAS Build:
\`\`\`bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
\`\`\`
`);

// ============================================================
// DONE
// ============================================================
console.log('');
console.log('  ═══════════════════════════════════════════');
console.log('  Installed: ' + installed + ' files in woulfai-mobile/');
console.log('  ═══════════════════════════════════════════');
console.log('');
console.log('  HOW TO RUN:');
console.log('');
console.log('    cd woulfai-mobile');
console.log('    npm install');
console.log('    npx expo start');
console.log('');
console.log('    → Scan QR code with Expo Go app on your phone');
console.log('    → Or press "i" for iOS simulator / "a" for Android');
console.log('');
console.log('  6 TABS:');
console.log('    📊 Pipeline    → Kanban stages, tap-to-edit, KPIs');
console.log('    🧠 Intel       → Personality profiles, battle cards');
console.log('    🎙️  Record     → Native audio recording (expo-av)');
console.log('    🧾 Expenses    → Camera receipts, mileage, send-off');
console.log('    🎓 Mentor      → Post-call analysis, pipeline auto-update');
console.log('    💰 Earnings    → Commission calculator, projections');
console.log('');
console.log('  SHARED STATE:');
console.log('    All tabs share AppState via React Context');
console.log('    Mentor → Pipeline probability auto-adjusts');
console.log('    Expenses → Earnings tab shows unreported');
console.log('    Pipeline → Commission auto-calculates');
console.log('');
console.log('  FOR APP STORE BUILDS:');
console.log('    npx expo prebuild');
console.log('    eas build --platform all');
console.log('');
