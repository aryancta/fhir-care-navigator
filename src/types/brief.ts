export type AgentName =
  | 'Context Reader'
  | 'Clinical Summarizer'
  | 'Risk & Gap Detector'
  | 'Medication Reconciler'
  | 'Safety & Completeness';

export type AgentStatus = 'queued' | 'running' | 'complete' | 'warning' | 'failed';

export type BriefMode = 'previsit' | 'discharge' | 'care-coordination';
export type SafetyStatus = 'safe' | 'review-needed' | 'escalate';
export type Severity = 'critical' | 'moderate' | 'informational';

export interface CitationRef {
  resourceId: string;
  fhirRef: string;
  resourceType: string;
  claim: string;
  evidence: string;
  confidence: number;
  sectionKey: string;
}

export interface BriefSectionBullet {
  text: string;
  severity?: Severity;
  citations?: string[];
  note?: string;
}

export interface BriefSection {
  key: string;
  title: string;
  bullets: BriefSectionBullet[];
  body?: string;
}

export interface MedicationRow {
  name: string;
  status: string;
  source: string;
  concern: string;
  concernLevel: Severity | 'none';
  resourceId?: string;
}

export interface RiskItem {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: string;
  rationale: string;
  evidence: string;
  suggestedAction: string;
  citations: string[];
  trend?: number[];
  trendLabel?: string;
}

export interface AgentRunOutput {
  agentName: AgentName;
  status: AgentStatus;
  startedAt: string;
  completedAt: string;
  output: Record<string, unknown>;
  notes?: string[];
}

export interface BriefPayload {
  id: string;
  patientId: string;
  mode: BriefMode;
  status: 'draft' | 'complete' | 'review-needed';
  safetyStatus: SafetyStatus;
  confidence: number;
  summary: string;
  recommendedNextAction: string;
  patientFriendlySummary?: string | null;
  sections: BriefSection[];
  medications: MedicationRow[];
  risks: RiskItem[];
  citations: CitationRef[];
  agentRuns: AgentRunOutput[];
  safetyChecklist: Array<{ label: string; status: 'ok' | 'missing' | 'warning' }>;
  createdAt: string;
}
