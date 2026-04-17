'use client';
import { useState } from 'react';
import { CareBrief } from '@/components/dashboard/care-brief';
import { MedicationTable } from '@/components/dashboard/medication-table';
import { RiskPanel } from '@/components/dashboard/risk-panel';
import { SourceDrawer } from '@/components/dashboard/source-drawer';
import { ExportActions } from '@/components/dashboard/export-actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { BriefPayload, BriefSection, CitationRef } from '@/types/brief';

export function BriefView({
  payload,
}: {
  payload: Omit<BriefPayload, 'status'> & {
    patient: { firstName: string; lastName: string; mrn: string };
    patientFriendlySummary: string | null | undefined;
    citations: CitationRef[];
    resourcesById: Record<string, { json: unknown; summary: string; lastUpdated: string }>;
  };
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeRef, setActiveRef] = useState<string | null>(null);

  const onCite = (r: string) => {
    setActiveRef(r);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8 space-y-4">
          <CareBrief
            summary={payload.summary}
            recommendedNextAction={payload.recommendedNextAction}
            sections={payload.sections as BriefSection[]}
            citations={payload.citations}
            onCitationClick={onCite}
          />
          <MedicationTable rows={payload.medications} onCite={onCite} />
          {payload.patientFriendlySummary && (
            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/5 p-4">
              <Accordion type="single" collapsible>
                <AccordionItem value="friendly" className="border-none">
                  <AccordionTrigger className="py-2 text-teal-100">Patient-friendly summary</AccordionTrigger>
                  <AccordionContent>
                    <div className="whitespace-pre-wrap text-sm text-teal-50">{payload.patientFriendlySummary}</div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}
        </div>
        <div className="xl:col-span-4">
          <RiskPanel risks={payload.risks} onCite={onCite} />
        </div>
      </div>

      <ExportActions
        briefId={payload.id}
        briefText={toText(payload)}
        briefJson={payload}
      />

      <SourceDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        citations={payload.citations}
        activeRef={activeRef}
        resourcesById={payload.resourcesById}
      />
    </div>
  );
}

function toText(p: Omit<BriefPayload, 'status'> & { patient: { firstName: string; lastName: string; mrn: string } }): string {
  const lines: string[] = [];
  lines.push(`Care Brief — ${p.patient.firstName} ${p.patient.lastName} (MRN ${p.patient.mrn})`);
  lines.push(`Safety: ${p.safetyStatus} · Confidence ${Math.round(p.confidence * 100)}%`);
  lines.push('');
  lines.push(p.summary);
  lines.push(`Next action: ${p.recommendedNextAction}`);
  lines.push('');
  for (const s of p.sections as BriefSection[]) {
    lines.push(`## ${s.title}`);
    for (const b of s.bullets) {
      lines.push(`- ${b.text}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
