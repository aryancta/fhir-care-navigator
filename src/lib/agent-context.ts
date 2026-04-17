import type {
  FHIRBundle,
  FHIRCondition,
  FHIRObservation,
  FHIRMedicationRequest,
  FHIRAllergyIntolerance,
  FHIREncounter,
  FHIRCarePlan,
  FHIRPatient,
  FHIRProcedure,
  NormalizedResource,
} from '@/types/fhir';
import { normalizeBundle, filterResources } from './fhir';

export interface AgentContext {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dob: string;
    sex: string;
    age: number;
    mrn: string;
    riskLevel: string;
    lastEncounterDate: string;
    primaryCondition: string;
  };
  mode: 'previsit' | 'discharge' | 'care-coordination';
  resources: NormalizedResource[];
  conditions: FHIRCondition[];
  observations: FHIRObservation[];
  medications: FHIRMedicationRequest[];
  allergies: FHIRAllergyIntolerance[];
  encounters: FHIREncounter[];
  carePlans: FHIRCarePlan[];
  procedures: FHIRProcedure[];
  demographic: FHIRPatient | undefined;
  bundle: FHIRBundle;
  resourceIndex: Map<string, NormalizedResource>;
}

export function buildAgentContext(params: {
  patient: AgentContext['patient'];
  bundle: FHIRBundle;
  mode: AgentContext['mode'];
}): AgentContext {
  const { patient, bundle, mode } = params;
  const resources = normalizeBundle(bundle);
  const resourceIndex = new Map<string, NormalizedResource>();
  for (const r of resources) {
    resourceIndex.set(`${r.resourceType}/${r.fhirId}`, r);
  }
  return {
    patient,
    mode,
    resources,
    conditions: filterResources<FHIRCondition>(bundle, 'Condition'),
    observations: filterResources<FHIRObservation>(bundle, 'Observation'),
    medications: filterResources<FHIRMedicationRequest>(bundle, 'MedicationRequest'),
    allergies: filterResources<FHIRAllergyIntolerance>(bundle, 'AllergyIntolerance'),
    encounters: filterResources<FHIREncounter>(bundle, 'Encounter'),
    carePlans: filterResources<FHIRCarePlan>(bundle, 'CarePlan'),
    procedures: filterResources<FHIRProcedure>(bundle, 'Procedure'),
    demographic: filterResources<FHIRPatient>(bundle, 'Patient')[0],
    bundle,
    resourceIndex,
  };
}
