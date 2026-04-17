'use client';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FhirResourceCard } from './fhir-resource-card';
import { Timeline } from './timeline';
import { RawJsonViewer } from './raw-json-viewer';
import { Badge } from '@/components/ui/badge';
import type { TimelineEvent } from '@/types/fhir';

interface Props {
  patient: {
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
      riskLevel: string;
      lastEncounterDate: string;
      resourceCounts: Record<string, number>;
    };
    bundle: unknown;
    timeline: TimelineEvent[];
    resources: Array<{
      id: string;
      resourceType: string;
      fhirId: string;
      summary: string;
      category: string;
      lastUpdated: string;
      json: unknown;
    }>;
  };
}

export function PatientTabs({ patient }: Props) {
  const groupedResources = patient.resources.reduce<Record<string, typeof patient.resources>>((acc, r) => {
    (acc[r.resourceType] ??= []).push(r);
    return acc;
  }, {});

  return (
    <Tabs defaultValue="overview">
      <TabsList className="flex-wrap">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="resources">Resources</TabsTrigger>
        <TabsTrigger value="timeline">Timeline</TabsTrigger>
        <TabsTrigger value="raw">Raw FHIR</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border/60 bg-card/60 p-4">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Patient</div>
            <div className="mt-1 text-lg font-semibold">
              {patient.demographics.firstName} {patient.demographics.lastName}
            </div>
            <div className="mt-0.5 text-sm text-muted-foreground">
              {patient.demographics.age}y {patient.demographics.sex} • MRN {patient.demographics.mrn} • DOB {patient.demographics.dob}
            </div>
            <div className="mt-3 text-sm">
              Primary concern:{' '}
              <span className="font-medium">{patient.summary.primaryCondition}</span>
            </div>
          </div>

          <div className="rounded-lg border border-border/60 bg-card/60 p-4">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Resource breakdown</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(patient.summary.resourceCounts).map(([k, v]) => (
                <Badge key={k} variant="outline" className="border-border/60 bg-background/50">
                  {k} · {v}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="resources">
        <div className="space-y-4">
          {Object.entries(groupedResources).map(([rt, list]) => (
            <div key={rt}>
              <div className="mb-2 text-sm font-semibold">
                {rt} <span className="text-muted-foreground">({list.length})</span>
              </div>
              <div className="space-y-2">
                {list.map((r) => (
                  <FhirResourceCard key={r.id} resource={r} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="timeline">
        <div className="rounded-lg border border-border/60 bg-card/60 p-5">
          <Timeline events={patient.timeline} />
        </div>
      </TabsContent>

      <TabsContent value="raw">
        <RawJsonViewer data={patient.bundle} defaultOpen />
      </TabsContent>
    </Tabs>
  );
}
