import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import type { FHIRBundle, FHIRResource } from '@/types/fhir';
import { buildTimeline, resourceCounts } from '@/lib/fhir';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const patient = await prisma.patient.findUnique({
    where: { id: params.id },
    include: { resources: true },
  });

  if (!patient) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const entries = patient.resources.map((r) => {
    let raw: FHIRResource;
    try {
      raw = JSON.parse(r.json) as FHIRResource;
    } catch {
      raw = { resourceType: r.resourceType, id: r.fhirId };
    }
    return { resource: raw };
  });

  const bundle: FHIRBundle = { resourceType: 'Bundle', type: 'collection', entry: entries };

  return NextResponse.json({
    patient: {
      id: patient.id,
      demographics: {
        firstName: patient.firstName,
        lastName: patient.lastName,
        dob: patient.dob,
        sex: patient.sex,
        age: patient.age,
        mrn: patient.mrn,
      },
      summary: {
        primaryCondition: patient.primaryCondition,
        riskLevel: patient.riskLevel,
        lastEncounterDate: patient.lastEncounterDate,
        resourceCounts: resourceCounts(bundle),
      },
      bundle,
      resources: patient.resources.map((r) => ({
        id: r.id,
        resourceType: r.resourceType,
        fhirId: r.fhirId,
        summary: r.summary,
        category: r.category,
        lastUpdated: r.lastUpdated,
        json: JSON.parse(r.json),
      })),
      timeline: buildTimeline(bundle),
    },
  });
}
