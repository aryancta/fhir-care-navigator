import type { BriefPayload } from '@/types/brief';
import { prisma } from './db';
import type { AgentContext } from './agent-context';
import { orchestrate } from './agent-orchestrator';

export async function buildAndPersistBrief(
  ctx: AgentContext,
  opts: { includePatientFriendly?: boolean } = {}
): Promise<BriefPayload> {
  const { brief } = orchestrate(ctx, opts);

  const record = await prisma.brief.create({
    data: {
      patientId: brief.patientId,
      mode: brief.mode,
      status: brief.status,
      safetyStatus: brief.safetyStatus,
      confidence: brief.confidence,
      summary: brief.summary,
      recommendedNextAction: brief.recommendedNextAction,
      patientFriendlySummary: brief.patientFriendlySummary ?? null,
      sections: JSON.stringify({
        sections: brief.sections,
        medications: brief.medications,
        risks: brief.risks,
        safetyChecklist: brief.safetyChecklist,
      }),
      agentRuns: JSON.stringify(brief.agentRuns),
    },
  });

  // Persist individual agent runs
  for (const run of brief.agentRuns) {
    await prisma.agentRun.create({
      data: {
        briefId: record.id,
        agentName: run.agentName,
        status: run.status,
        inputContext: JSON.stringify({ patientId: ctx.patient.id, mode: ctx.mode }),
        output: JSON.stringify(run.output),
        startedAt: new Date(run.startedAt),
        completedAt: new Date(run.completedAt),
      },
    });
  }

  // Persist citations, looking up resource IDs
  const dbResources = await prisma.fHIRResource.findMany({ where: { patientId: ctx.patient.id } });
  const resourceMap = new Map<string, string>();
  for (const r of dbResources) {
    resourceMap.set(`${r.resourceType}/${r.fhirId}`, r.id);
  }

  for (const c of brief.citations) {
    const dbId = resourceMap.get(c.fhirRef);
    if (!dbId) continue;
    await prisma.briefCitation.create({
      data: {
        briefId: record.id,
        resourceId: dbId,
        sectionKey: c.sectionKey,
        claim: c.claim,
        evidence: c.evidence,
        confidence: c.confidence,
      },
    });
  }

  return {
    ...brief,
    id: record.id,
    createdAt: record.createdAt.toISOString(),
  };
}
