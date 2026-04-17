import type { Severity } from '@/types/brief';

export const APP_NAME = 'FHIR Care Navigator';
export const APP_TAGLINE = 'Multi-agent FHIR care briefs that turn chart chaos into clinician-ready action';

export const RESOURCE_CATEGORY: Record<string, string> = {
  Patient: 'demographics',
  Condition: 'problems',
  Observation: 'labs',
  MedicationRequest: 'meds',
  AllergyIntolerance: 'allergies',
  Encounter: 'encounters',
  CarePlan: 'careplans',
  Procedure: 'procedures',
};

export const SEVERITY_STYLES: Record<Severity, string> = {
  critical: 'bg-red-500/10 text-red-400 border-red-500/40',
  moderate: 'bg-amber-500/10 text-amber-400 border-amber-500/40',
  informational: 'bg-teal-500/10 text-teal-300 border-teal-500/30',
};

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  moderate: 'Moderate',
  informational: 'Info',
};

export const AGENTS = [
  {
    name: 'Context Reader',
    description: 'Parses FHIR bundle, normalizes resources, and builds a working clinical context.',
  },
  {
    name: 'Clinical Summarizer',
    description: 'Produces the patient snapshot, active issues, and recent trends narrative.',
  },
  {
    name: 'Risk & Gap Detector',
    description: 'Flags uncontrolled vitals, missing screenings, and unresolved problems.',
  },
  {
    name: 'Medication Reconciler',
    description: 'Cross-checks active meds, duplicates, allergy conflicts, and adherence.',
  },
  {
    name: 'Safety & Completeness',
    description: 'Confirms source coverage, scores confidence, and sets escalation status.',
  },
] as const;
