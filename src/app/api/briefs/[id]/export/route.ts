import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const brief = await prisma.brief.findUnique({
    where: { id: params.id },
    include: {
      citations: { include: { resource: true } },
      patient: true,
    },
  });
  if (!brief) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const sectionData = JSON.parse(brief.sections);

  return NextResponse.json({
    export: {
      brief: {
        id: brief.id,
        mode: brief.mode,
        status: brief.status,
        safetyStatus: brief.safetyStatus,
        confidence: brief.confidence,
        summary: brief.summary,
        recommendedNextAction: brief.recommendedNextAction,
        patientFriendlySummary: brief.patientFriendlySummary,
        sections: sectionData.sections,
        medications: sectionData.medications,
        risks: sectionData.risks,
        safetyChecklist: sectionData.safetyChecklist,
        agentRuns: JSON.parse(brief.agentRuns),
        createdAt: brief.createdAt,
      },
      patient: {
        id: brief.patient.id,
        firstName: brief.patient.firstName,
        lastName: brief.patient.lastName,
        mrn: brief.patient.mrn,
        dob: brief.patient.dob,
        sex: brief.patient.sex,
        age: brief.patient.age,
      },
      sources: brief.citations.map((c) => ({
        id: c.resource.id,
        resourceType: c.resource.resourceType,
        fhirId: c.resource.fhirId,
        summary: c.resource.summary,
        lastUpdated: c.resource.lastUpdated,
        claim: c.claim,
        evidence: c.evidence,
      })),
      generatedAt: new Date().toISOString(),
    },
  });
}
