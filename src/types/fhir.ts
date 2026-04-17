export type FHIRResourceType =
  | 'Patient'
  | 'Condition'
  | 'Observation'
  | 'MedicationRequest'
  | 'AllergyIntolerance'
  | 'Encounter'
  | 'CarePlan'
  | 'Procedure';

export interface FHIRCoding {
  system?: string;
  code?: string;
  display?: string;
}

export interface FHIRCodeableConcept {
  coding?: FHIRCoding[];
  text?: string;
}

export interface FHIRReference {
  reference?: string;
  display?: string;
}

export interface FHIRResource {
  resourceType: FHIRResourceType | string;
  id: string;
  meta?: { lastUpdated?: string; versionId?: string };
  [key: string]: unknown;
}

export interface FHIRPatient extends FHIRResource {
  resourceType: 'Patient';
  name?: Array<{ family?: string; given?: string[]; use?: string }>;
  gender?: string;
  birthDate?: string;
  identifier?: Array<{ system?: string; value?: string; type?: FHIRCodeableConcept }>;
  telecom?: Array<{ system?: string; value?: string; use?: string }>;
  address?: Array<{ line?: string[]; city?: string; state?: string; postalCode?: string }>;
}

export interface FHIRCondition extends FHIRResource {
  resourceType: 'Condition';
  code?: FHIRCodeableConcept;
  clinicalStatus?: FHIRCodeableConcept;
  verificationStatus?: FHIRCodeableConcept;
  severity?: FHIRCodeableConcept;
  onsetDateTime?: string;
  recordedDate?: string;
  subject?: FHIRReference;
  category?: FHIRCodeableConcept[];
}

export interface FHIRObservation extends FHIRResource {
  resourceType: 'Observation';
  status?: string;
  category?: FHIRCodeableConcept[];
  code?: FHIRCodeableConcept;
  subject?: FHIRReference;
  effectiveDateTime?: string;
  valueQuantity?: { value?: number; unit?: string; system?: string; code?: string };
  valueString?: string;
  interpretation?: FHIRCodeableConcept[];
  component?: Array<{
    code?: FHIRCodeableConcept;
    valueQuantity?: { value?: number; unit?: string };
  }>;
}

export interface FHIRMedicationRequest extends FHIRResource {
  resourceType: 'MedicationRequest';
  status?: string;
  intent?: string;
  medicationCodeableConcept?: FHIRCodeableConcept;
  subject?: FHIRReference;
  authoredOn?: string;
  dosageInstruction?: Array<{ text?: string }>;
  reasonReference?: FHIRReference[];
}

export interface FHIRAllergyIntolerance extends FHIRResource {
  resourceType: 'AllergyIntolerance';
  clinicalStatus?: FHIRCodeableConcept;
  verificationStatus?: FHIRCodeableConcept;
  type?: string;
  category?: string[];
  criticality?: string;
  code?: FHIRCodeableConcept;
  patient?: FHIRReference;
  recordedDate?: string;
  reaction?: Array<{
    manifestation?: FHIRCodeableConcept[];
    severity?: string;
    description?: string;
  }>;
}

export interface FHIREncounter extends FHIRResource {
  resourceType: 'Encounter';
  status?: string;
  class?: FHIRCoding;
  type?: FHIRCodeableConcept[];
  subject?: FHIRReference;
  period?: { start?: string; end?: string };
  reasonCode?: FHIRCodeableConcept[];
  serviceProvider?: FHIRReference;
}

export interface FHIRCarePlan extends FHIRResource {
  resourceType: 'CarePlan';
  status?: string;
  intent?: string;
  title?: string;
  description?: string;
  subject?: FHIRReference;
  period?: { start?: string; end?: string };
  activity?: Array<{ detail?: { description?: string; status?: string } }>;
}

export interface FHIRProcedure extends FHIRResource {
  resourceType: 'Procedure';
  status?: string;
  code?: FHIRCodeableConcept;
  subject?: FHIRReference;
  performedDateTime?: string;
}

export interface FHIRBundle {
  resourceType: 'Bundle';
  type: string;
  entry: Array<{ resource: FHIRResource }>;
}

export interface NormalizedResource {
  id: string;
  fhirId: string;
  resourceType: string;
  category: string;
  summary: string;
  lastUpdated: string;
  raw: FHIRResource;
}

export interface TimelineEvent {
  id: string;
  date: string;
  type: string;
  title: string;
  description: string;
  severity?: 'info' | 'warning' | 'critical';
  resourceRef?: string;
}
