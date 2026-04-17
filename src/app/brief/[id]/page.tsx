import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { SafetyBanner } from '@/components/dashboard/safety-banner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { BriefView } from './brief-view';

export const dynamic = 'force-dynamic';

export default async function BriefPage({ params }: { params: { id: string } }) {
  const brief = await prisma.brief.findUnique({
    where: { id: params.id },
    include: {
      citations: { include: { resource: true } },
      patient: true,
    },
  });
  if (!brief) notFound();

  const sectionData = JSON.parse(brief.sections);
  const agentRuns = JSON.parse(brief.agentRuns);

  const citations = brief.citations.map((c) => ({
    resourceId: c.resource.id,
    fhirRef: `${c.resource.resourceType}/${c.resource.fhirId}`,
    resourceType: c.resource.resourceType,
    claim: c.claim,
    evidence: c.evidence,
    confidence: c.confidence,
    sectionKey: c.sectionKey,
  }));

  const resourcesById: Record<string, { json: unknown; summary: string; lastUpdated: string }> = {};
  for (const c of brief.citations) {
    resourcesById[c.resource.id] = {
      json: JSON.parse(c.resource.json),
      summary: c.resource.summary,
      lastUpdated: c.resource.lastUpdated.toISOString(),
    };
  }

  const payload = {
    id: brief.id,
    patientId: brief.patientId,
    patient: brief.patient,
    createdAt: brief.createdAt.toISOString(),
    mode: brief.mode as 'previsit' | 'discharge' | 'care-coordination',
    safetyStatus: brief.safetyStatus as 'safe' | 'review-needed' | 'escalate',
    confidence: brief.confidence,
    summary: brief.summary,
    recommendedNextAction: brief.recommendedNextAction,
    patientFriendlySummary: brief.patientFriendlySummary,
    sections: sectionData.sections,
    medications: sectionData.medications,
    risks: sectionData.risks,
    safetyChecklist: sectionData.safetyChecklist,
    agentRuns,
    citations,
    resourcesById,
  };

  return (
    <div className="container space-y-4 py-6 print-container">
      <div className="no-print flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <Button asChild size="sm" variant="outline">
          <Link href={`/dashboard?patient=${brief.patientId}`}>
            <FileText className="h-4 w-4" /> Open in navigator
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Care brief</div>
            <div className="mt-1 text-xl font-semibold">
              {brief.patient.firstName} {brief.patient.lastName} · {brief.mode}
            </div>
            <div className="text-xs text-muted-foreground">
              Generated {formatDateTime(brief.createdAt)} · brief id {brief.id}
            </div>
          </div>
          <Badge variant="outline" className="border-border/60">
            {brief.patient.age}y {brief.patient.sex} · MRN {brief.patient.mrn}
          </Badge>
        </div>
      </div>

      <SafetyBanner
        status={payload.safetyStatus}
        confidence={payload.confidence}
        checklist={payload.safetyChecklist}
      />

      <BriefView payload={payload} />
    </div>
  );
}
