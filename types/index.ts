export type Stage = 'lead' | 'qualification' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost'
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
