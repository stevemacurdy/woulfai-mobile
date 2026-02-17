import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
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
