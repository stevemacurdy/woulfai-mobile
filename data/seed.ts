import type { Contact, Project, Expense, CommissionParams } from '@/types'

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
