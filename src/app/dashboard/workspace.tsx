'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  Users,
  Play,
  FileText,
  ExternalLink,
  Info,
  HeartPulse,
} from 'lucide-react';
import { PatientHeader } from '@/components/dashboard/patient-header';
import { ResourceStrip } from '@/components/dashboard/resource-strip';
import { AgentPipeline } from '@/components/dashboard/agent-pipeline';
import { CareBrief } from '@/components/dashboard/care-brief';
import { RiskPanel } from '@/components/dashboard/risk-panel';
import { MedicationTable } from '@/components/dashboard/medication-table';
import { SourceDrawer } from '@/components/dashboard/source-drawer';
import { SafetyBanner } from '@/components/dashboard/safety-banner';
import { ExportActions } from '@/components/dashboard/export-actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toaster';
import { AGENTS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import type {
  AgentName,
  AgentRunOutput,
  BriefPayload,
  BriefSection,
} from '@/types/brief';

interface PatientListItem {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  age: number;
  sex: string;
  mrn: string;
  primaryCondition: string;
  lastEncounterDate: string;
  riskLevel: 'low' | 'moderate' | 'high';
  resourceCounts: Record<string, number>;
}

interface PatientDetail {
  id: string;
  demographics: {
    firstName: string;
    lastName: string;
    dob: string;
    sex: string;
    age: number;
    mrn: string;
  };
  summary: {
    primaryCondition: string;
    riskLevel: 'low' | 'moderate' | 'high';
    lastEncounterDate: string;
    resourceCounts: Record<string, number>;
  };
  resources: Array<{
    id: string;
    resourceType: string;
    fhirId: string;
    summary: string;
    category: string;
    lastUpdated: string;
    json: unknown;
  }>;
}

export function DashboardWorkspace() {
  const router = useRouter();
  const params = useSearchParams();
  const selectedId = params.get('patient');
  const { toast } = useToast();

  const [patients, setPatients] = useState<PatientListItem[] | null>(null);
  const [detail, setDetail] = useState<PatientDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [runs, setRuns] = useState<AgentRunOutput[] | null>(null);
  const [activeAgent, setActiveAgent] = useState<AgentName | null>(null);
  const [brief, setBrief] = useState<BriefPayload | null>(null);
  const [mode, setMode] = useState<'previsit' | 'discharge' | 'care-coordination'>('care-coordination');
  const [generating, setGenerating] = useState(false);
  const [activeCitation, setActiveCitation] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [showFriendly, setShowFriendly] = useState(false);
  const timerRef = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    fetch('/api/patients')
      .then((r) => r.json())
      .then((d) => setPatients(d.patients))
      .catch(() => setPatients([]));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingDetail(true);
    setDetail(null);
    setRuns(null);
    setBrief(null);
    setActiveAgent(null);
    fetch(`/api/patients/${selectedId}`)
      .then((r) => r.json())
      .then((d) => setDetail(d.patient))
      .finally(() => setLoadingDetail(false));
  }, [selectedId]);

  const resourcesById = useMemo(() => {
    const map: Record<string, { json: unknown; summary: string; lastUpdated: string }> = {};
    if (detail) {
      for (const r of detail.resources) {
        map[r.id] = { json: r.json, summary: r.summary, lastUpdated: r.lastUpdated };
      }
    }
    return map;
  }, [detail]);

  const runAgentAnimation = useCallback(() => {
    timerRef.current.forEach((t) => clearTimeout(t));
    timerRef.current = [];
    AGENTS.forEach((a, i) => {
      timerRef.current.push(
        setTimeout(() => setActiveAgent(a.name as AgentName), i * 650)
      );
    });
  }, []);

  const generate = useCallback(async () => {
    if (!selectedId) return;
    setGenerating(true);
    setRuns(null);
    setBrief(null);
    setActiveAgent('Context Reader');
    runAgentAnimation();
    try {
      const res = await fetch('/api/briefs/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: selectedId, mode, includePatientFriendly: true }),
      });
      if (!res.ok) throw new Error('Failed');
      const b = (await res.json()) as BriefPayload;
      await new Promise((r) => setTimeout(r, 700));
      setBrief(b);
      setRuns(b.agentRuns);
      setActiveAgent(null);
      toast({ title: 'Brief ready', description: `${b.safetyStatus === 'safe' ? 'All safety checks passed.' : 'Review recommended.'}` });
    } catch {
      toast({ title: 'Generation failed', description: 'Please try again.' });
      setActiveAgent(null);
    } finally {
      setGenerating(false);
    }
  }, [selectedId, mode, runAgentAnimation, toast]);

  const openCitation = (ref: string) => {
    setActiveCitation(ref);
    setDrawerOpen(true);
  };

  if (!selectedId) {
    return <PatientSelectPanel patients={patients} />;
  }

  const briefText = brief ? buildPlainText(brief) : '';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Overview</Link>
          <span>/</span>
          <span>Dashboard</span>
        </div>
        <Link href="/" className="text-xs text-muted-foreground hover:text-foreground">
          ← Change patient
        </Link>
      </div>

      {loadingDetail && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}

      {detail && (
        <>
          <PatientHeader
            patient={{
              firstName: detail.demographics.firstName,
              lastName: detail.demographics.lastName,
              age: detail.demographics.age,
              sex: detail.demographics.sex,
              mrn: detail.demographics.mrn,
              riskLevel: detail.summary.riskLevel,
              primaryCondition: detail.summary.primaryCondition,
              lastEncounterDate: detail.summary.lastEncounterDate,
            }}
            mode={mode}
          />

          <ResourceStrip counts={detail.summary.resourceCounts} />

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-card/60 p-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <HeartPulse className="h-3.5 w-3.5 text-teal-400" /> Mode
            </div>
            {(['care-coordination', 'previsit', 'discharge'] as const).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={mode === m ? 'default' : 'outline'}
                onClick={() => setMode(m)}
                disabled={generating}
              >
                {m.replace('-', ' ')}
              </Button>
            ))}
            <div className="ml-auto flex items-center gap-2">
              <Button asChild size="sm" variant="ghost">
                <Link href={`/patients/${detail.id}`}>
                  <FileText className="h-4 w-4" /> Chart
                </Link>
              </Button>
              <Button size="lg" onClick={generate} disabled={generating}>
                <Play className="h-4 w-4" /> {generating ? 'Running pipeline…' : brief ? 'Regenerate brief' : 'Generate care brief'}
              </Button>
            </div>
          </div>

          <AgentPipeline
            runs={runs}
            activeAgent={activeAgent}
            selected={selectedAgent}
            onSelect={(a) => setSelectedAgent(a === selectedAgent ? null : a)}
          />

          <div className="grid gap-4 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <div className="space-y-4">
                {brief && (
                  <SafetyBanner
                    status={brief.safetyStatus}
                    confidence={brief.confidence}
                    checklist={brief.safetyChecklist}
                  />
                )}

                {!brief && !generating && (
                  <EmptyBriefPlaceholder onGenerate={generate} />
                )}

                {generating && !brief && <BriefGenerationSkeleton />}

                {brief && (
                  <>
                    <CareBrief
                      summary={brief.summary}
                      recommendedNextAction={brief.recommendedNextAction}
                      sections={brief.sections}
                      citations={brief.citations}
                      onCitationClick={openCitation}
                    />
                    <MedicationTable rows={brief.medications} onCite={openCitation} />
                    {brief.patientFriendlySummary && (
                      <PatientFriendlyAccordion summary={brief.patientFriendlySummary} open={showFriendly} onOpen={setShowFriendly} />
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="xl:col-span-4">
              <div className="space-y-4">
                {brief && <RiskPanel risks={brief.risks} onCite={openCitation} />}
                {!brief && <RiskPanelPlaceholder />}
                <SidePanelNotes onOpenDrawer={() => setDrawerOpen(true)} hasBrief={!!brief} />
              </div>
            </div>
          </div>

          {brief && (
            <ExportActions
              briefId={brief.id}
              briefText={briefText}
              briefJson={brief}
              onRegenerate={generate}
              regenerating={generating}
            />
          )}

          <SourceDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            citations={brief?.citations ?? []}
            activeRef={activeCitation}
            resourcesById={resourcesById}
          />

          <AgentOutputDialog
            open={!!selectedAgent}
            onOpenChange={(o) => !o && setSelectedAgent(null)}
            agentName={selectedAgent}
            run={runs?.find((r) => r.agentName === selectedAgent) ?? null}
          />
        </>
      )}
    </div>
  );
}

function PatientSelectPanel({ patients }: { patients: PatientListItem[] | null }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Users className="h-4 w-4" /> Choose a patient to load their FHIR context
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {patients === null &&
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        {patients?.map((p) => (
          <Card key={p.id}>
            <CardContent className="flex h-full flex-col gap-2 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.age}y {p.sex} • MRN {p.mrn}
                  </div>
                </div>
                <Badge
                  className={
                    p.riskLevel === 'high'
                      ? 'border-red-500/40 bg-red-500/10 text-red-300'
                      : p.riskLevel === 'moderate'
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  }
                >
                  {p.riskLevel}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">{p.primaryCondition}</div>
              <div className="text-xs text-muted-foreground">Last visit {formatDate(p.lastEncounterDate)}</div>
              <div className="mt-auto">
                <Button asChild size="sm" className="w-full">
                  <Link href={`/dashboard?patient=${p.id}`}>Open</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function EmptyBriefPlaceholder({ onGenerate }: { onGenerate: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-teal-500/10 text-teal-300">
        <Stethoscope className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold">Ready when you are</h3>
      <p className="mt-1 max-w-sm mx-auto text-sm text-muted-foreground">
        Click generate to run the multi-agent pipeline over this patient's FHIR context. The pipeline will produce a
        cited, safety-checked care brief.
      </p>
      <Button className="mt-4" onClick={onGenerate}>
        <Play className="h-4 w-4" /> Generate care brief
      </Button>
    </div>
  );
}

function BriefGenerationSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-64 w-full" />
      <div className="grid gap-2 sm:grid-cols-2">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    </div>
  );
}

function RiskPanelPlaceholder() {
  return (
    <div className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-5 text-sm text-muted-foreground">
      <div className="font-medium text-foreground">Risk panel</div>
      <p className="mt-1 text-xs">Risks and care gaps will appear here once the agent pipeline completes.</p>
    </div>
  );
}

function SidePanelNotes({ onOpenDrawer, hasBrief }: { onOpenDrawer: () => void; hasBrief: boolean }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-4 text-sm">
      <div className="flex items-center gap-2 text-foreground">
        <Info className="h-4 w-4 text-teal-400" />
        <span className="font-medium">Source traceability</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Every claim in the brief links to the FHIR resource that supports it. Open the drawer to inspect raw JSON, or
        click any citation chip in the document.
      </p>
      <Button size="sm" variant="outline" className="mt-3" onClick={onOpenDrawer} disabled={!hasBrief}>
        <ExternalLink className="h-4 w-4" /> Open source drawer
      </Button>
    </div>
  );
}

function AgentOutputDialog({
  open,
  onOpenChange,
  agentName,
  run,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  agentName: string | null;
  run: AgentRunOutput | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{agentName ?? 'Agent output'}</DialogTitle>
          <DialogDescription>
            Structured JSON produced by this agent and passed downstream in the A2A chain.
          </DialogDescription>
        </DialogHeader>
        {run ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs">
              <Badge variant={run.status === 'warning' ? 'warning' : run.status === 'complete' ? 'success' : 'info'}>
                {run.status}
              </Badge>
              <span className="text-muted-foreground">
                {new Date(run.startedAt).toLocaleTimeString()} → {new Date(run.completedAt).toLocaleTimeString()}
              </span>
            </div>
            {run.notes && run.notes.length > 0 && (
              <ul className="rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs text-amber-200">
                {run.notes.map((n, i) => (
                  <li key={i}>• {n}</li>
                ))}
              </ul>
            )}
            <pre className="max-h-80 overflow-auto rounded-md border border-border/60 bg-background/60 p-3 text-[11px] leading-relaxed text-teal-100">
              {JSON.stringify(run.output, null, 2)}
            </pre>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Pipeline has not run this agent yet.</div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PatientFriendlyAccordion({ summary, open, onOpen }: { summary: string; open: boolean; onOpen: (b: boolean) => void }) {
  return (
    <div className="rounded-2xl border border-teal-500/30 bg-teal-500/5 p-4">
      <button
        className="flex w-full items-center justify-between text-left"
        onClick={() => onOpen(!open)}
      >
        <div>
          <div className="text-sm font-semibold text-teal-100">Patient-friendly summary</div>
          <div className="text-xs text-teal-200/70">Plain-language version for sharing with the patient.</div>
        </div>
        <span className="text-xs text-teal-200">{open ? 'Hide' : 'Show'}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="mt-3 whitespace-pre-wrap rounded-md border border-teal-500/30 bg-background/30 p-3 text-sm text-teal-50">
              {summary}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function buildPlainText(b: BriefPayload): string {
  const lines: string[] = [];
  lines.push(`Care Brief — ${b.patientId}`);
  lines.push(`Mode: ${b.mode}`);
  lines.push(`Safety: ${b.safetyStatus}, confidence ${Math.round(b.confidence * 100)}%`);
  lines.push('');
  lines.push(`Executive summary: ${b.summary}`);
  lines.push(`Next action: ${b.recommendedNextAction}`);
  lines.push('');
  for (const s of b.sections as BriefSection[]) {
    lines.push(`## ${s.title}`);
    for (const bu of s.bullets) {
      lines.push(`- ${bu.text}`);
      if (bu.note) lines.push(`    → ${bu.note}`);
      if (bu.citations?.length) lines.push(`    [${bu.citations.join(', ')}]`);
    }
    lines.push('');
  }
  if (b.patientFriendlySummary) {
    lines.push('## Patient-friendly summary');
    lines.push(b.patientFriendlySummary);
  }
  return lines.join('\n');
}
