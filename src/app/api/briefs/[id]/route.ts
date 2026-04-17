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
  if (!brief) return NextResponse.json({ error: 'Brief not found' }, { status: 404 });

  const sectionData = JSON.parse(brief.sections);
  const agentRuns = JSON.parse(brief.agentRuns);

  return NextResponse.json({
    brief: {
      id: brief.id,
      patientId: brief.patientId,
      patient: {
        id: brief.patient.id,
        firstName: brief.patient.firstName,
        lastName: brief.patient.lastName,
        mrn: brief.patient.mrn,
        age: brief.patient.age,
        sex: brief.patient.sex,
        dob: brief.patient.dob,
        riskLevel: brief.patient.riskLevel,
        primaryCondition: brief.patient.primaryCondition,
      },
      createdAt: brief.createdAt,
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
      agentRuns,
      citations: brief.citations.map((c) => ({
        id: c.id,
        sectionKey: c.sectionKey,
        claim: c.claim,
        evidence: c.evidence,
        confidence: c.confidence,
        resource: {
          id: c.resource.id,
          resourceType: c.resource.resourceType,
          fhirId: c.resource.fhirId,
          summary: c.resource.summary,
          lastUpdated: c.resource.lastUpdated,
          json: JSON.parse(c.resource.json),
        },
      })),
    },
  });
}
