import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { buildAgentContext } from '@/lib/agent-context';
import { buildAndPersistBrief } from '@/lib/brief-builder';
import type { FHIRBundle, FHIRResource } from '@/types/fhir';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  patientId: z.string(),
  mode: z.enum(['previsit', 'discharge', 'care-coordination']).default('care-coordination'),
  includePatientFriendly: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body', issues: parsed.error.issues }, { status: 400 });
  }
  const { patientId, mode, includePatientFriendly } = parsed.data;

  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    include: { resources: true },
  });
  if (!patient) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });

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

  const ctx = buildAgentContext({
    patient: {
      id: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      dob: patient.dob,
      sex: patient.sex,
      age: patient.age,
      mrn: patient.mrn,
      riskLevel: patient.riskLevel,
      lastEncounterDate: patient.lastEncounterDate,
      primaryCondition: patient.primaryCondition,
    },
    bundle,
    mode,
  });

  const brief = await buildAndPersistBrief(ctx, { includePatientFriendly });

  return NextResponse.json({
    briefId: brief.id,
    status: brief.status,
    safetyStatus: brief.safetyStatus,
    confidence: brief.confidence,
    sections: brief.sections,
    citations: brief.citations,
    agentRuns: brief.agentRuns,
    recommendedNextAction: brief.recommendedNextAction,
    medications: brief.medications,
    risks: brief.risks,
    summary: brief.summary,
    patientFriendlySummary: brief.patientFriendlySummary,
    safetyChecklist: brief.safetyChecklist,
    createdAt: brief.createdAt,
    patientId: brief.patientId,
    mode: brief.mode,
  });
}
