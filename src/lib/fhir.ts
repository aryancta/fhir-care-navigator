import type {
  FHIRBundle,
  FHIRResource,
  FHIRPatient,
  FHIRCondition,
  FHIRObservation,
  FHIRMedicationRequest,
  FHIRAllergyIntolerance,
  FHIREncounter,
  FHIRCarePlan,
  FHIRProcedure,
  NormalizedResource,
  TimelineEvent,
} from '@/types/fhir';
import { RESOURCE_CATEGORY } from './constants';

export function resourceSummary(resource: FHIRResource): string {
  switch (resource.resourceType) {
    case 'Patient': {
      const p = resource as FHIRPatient;
      const name = p.name?.[0];
      const given = name?.given?.join(' ') ?? '';
      return `${given} ${name?.family ?? ''}`.trim() || 'Patient record';
    }
    case 'Condition': {
      const c = resource as FHIRCondition;
      const status = c.clinicalStatus?.coding?.[0]?.code ?? c.clinicalStatus?.coding?.[0]?.display ?? 'unknown';
      return `${c.code?.text ?? 'Condition'} • ${status}`;
    }
    case 'Observation': {
      const o = resource as FHIRObservation;
      if (o.component && o.component.length > 0) {
        const parts = o.component
          .map((c) => `${c.code?.text ?? ''} ${c.valueQuantity?.value ?? ''}${c.valueQuantity?.unit ?? ''}`.trim())
          .join(' / ');
        return `${o.code?.text ?? 'Observation'}: ${parts}`;
      }
      if (o.valueQuantity) {
        return `${o.code?.text ?? 'Observation'}: ${o.valueQuantity.value}${o.valueQuantity.unit ?? ''}`;
      }
      return o.code?.text ?? 'Observation';
    }
    case 'MedicationRequest': {
      const m = resource as FHIRMedicationRequest;
      const name = m.medicationCodeableConcept?.text ?? 'Medication';
      const dose = m.dosageInstruction?.[0]?.text ?? '';
      return dose ? `${name} — ${dose}` : name;
    }
    case 'AllergyIntolerance': {
      const a = resource as FHIRAllergyIntolerance;
      const crit = a.criticality ? ` (${a.criticality})` : '';
      return `${a.code?.text ?? 'Allergy'}${crit}`;
    }
    case 'Encounter': {
      const e = resource as FHIREncounter;
      return `${e.type?.[0]?.text ?? e.class?.display ?? 'Encounter'} — ${
        e.period?.start ? new Date(e.period.start).toLocaleDateString() : ''
      }`;
    }
    case 'CarePlan': {
      const cp = resource as FHIRCarePlan;
      return cp.title ?? cp.description ?? 'Care plan';
    }
    case 'Procedure': {
      const p = resource as FHIRProcedure;
      return `${p.code?.text ?? 'Procedure'}${
        p.performedDateTime ? ' — ' + new Date(p.performedDateTime).toLocaleDateString() : ''
      }`;
    }
    default:
      return resource.resourceType;
  }
}

export function normalizeBundle(bundle: FHIRBundle): NormalizedResource[] {
  return bundle.entry.map((entry, idx) => {
    const r = entry.resource;
    return {
      id: `${r.resourceType}-${r.id ?? idx}`,
      fhirId: r.id,
      resourceType: r.resourceType,
      category: RESOURCE_CATEGORY[r.resourceType] ?? 'other',
      summary: resourceSummary(r),
      lastUpdated: r.meta?.lastUpdated ?? new Date().toISOString(),
      raw: r,
    };
  });
}

export function resourceCounts(bundle: FHIRBundle): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const e of bundle.entry) {
    counts[e.resource.resourceType] = (counts[e.resource.resourceType] ?? 0) + 1;
  }
  return counts;
}

export function buildTimeline(bundle: FHIRBundle): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  for (const entry of bundle.entry) {
    const r = entry.resource;
    switch (r.resourceType) {
      case 'Encounter': {
        const e = r as FHIREncounter;
        if (e.period?.start) {
          events.push({
            id: `enc-${e.id}`,
            date: e.period.start,
            type: 'Encounter',
            title: e.type?.[0]?.text ?? e.class?.display ?? 'Encounter',
            description: e.reasonCode?.[0]?.text ?? '',
            severity: 'info',
            resourceRef: `Encounter/${e.id}`,
          });
        }
        break;
      }
      case 'Observation': {
        const o = r as FHIRObservation;
        if (o.effectiveDateTime) {
          const high = o.interpretation?.[0]?.coding?.[0]?.code === 'H';
          const low = o.interpretation?.[0]?.coding?.[0]?.code === 'L';
          events.push({
            id: `obs-${o.id}`,
            date: o.effectiveDateTime,
            type: 'Observation',
            title: o.code?.text ?? 'Observation',
            description: resourceSummary(o),
            severity: high || low ? 'warning' : 'info',
            resourceRef: `Observation/${o.id}`,
          });
        }
        break;
      }
      case 'MedicationRequest': {
        const m = r as FHIRMedicationRequest;
        if (m.authoredOn) {
          events.push({
            id: `med-${m.id}`,
            date: m.authoredOn,
            type: 'Medication',
            title: m.medicationCodeableConcept?.text ?? 'Medication',
            description: m.dosageInstruction?.[0]?.text ?? '',
            severity: 'info',
            resourceRef: `MedicationRequest/${m.id}`,
          });
        }
        break;
      }
      case 'Condition': {
        const c = r as FHIRCondition;
        if (c.onsetDateTime || c.recordedDate) {
          events.push({
            id: `cond-${c.id}`,
            date: c.onsetDateTime ?? c.recordedDate!,
            type: 'Condition',
            title: c.code?.text ?? 'Condition',
            description: resourceSummary(c),
            severity: 'warning',
            resourceRef: `Condition/${c.id}`,
          });
        }
        break;
      }
      case 'Procedure': {
        const p = r as FHIRProcedure;
        if (p.performedDateTime) {
          events.push({
            id: `proc-${p.id}`,
            date: p.performedDateTime,
            type: 'Procedure',
            title: p.code?.text ?? 'Procedure',
            description: '',
            severity: 'info',
            resourceRef: `Procedure/${p.id}`,
          });
        }
        break;
      }
    }
  }
  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function findResource<T extends FHIRResource>(
  bundle: FHIRBundle,
  predicate: (r: FHIRResource) => boolean
): T | undefined {
  const entry = bundle.entry.find((e) => predicate(e.resource));
  return entry?.resource as T | undefined;
}

export function filterResources<T extends FHIRResource>(
  bundle: FHIRBundle,
  type: string
): T[] {
  return bundle.entry.filter((e) => e.resource.resourceType === type).map((e) => e.resource as T);
}
