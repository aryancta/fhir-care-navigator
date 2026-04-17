import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { PatientTabs } from '@/components/patient/patient-tabs';
import { buildTimeline, resourceCounts } from '@/lib/fhir';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Stethoscope } from 'lucide-react';
import type { FHIRBundle, FHIRResource } from '@/types/fhir';

export const dynamic = 'force-dynamic';

export default async function PatientPage({ params }: { params: { id: string } }) {
  const patient = await prisma.patient.findUnique({
    where: { id: params.id },
    include: { resources: true },
  });
  if (!patient) notFound();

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

  const data = {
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
    timeline: buildTimeline(bundle),
    resources: patient.resources.map((r) => ({
      id: r.id,
      resourceType: r.resourceType,
      fhirId: r.fhirId,
      summary: r.summary,
      category: r.category,
      lastUpdated: r.lastUpdated.toISOString(),
      json: JSON.parse(r.json),
    })),
  };

  const risk =
    patient.riskLevel === 'high'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : patient.riskLevel === 'moderate'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';

  return (
    <div className="container space-y-5 py-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to overview
        </Link>
        <Button asChild size="sm">
          <Link href={`/dashboard?patient=${patient.id}`}>
            <Stethoscope className="h-4 w-4" /> Open in navigator
          </Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="text-lg font-semibold">
              {patient.firstName} {patient.lastName}
            </div>
            <div className="text-sm text-muted-foreground">
              {patient.age}y {patient.sex} • MRN {patient.mrn} • Last visit{' '}
              {new Date(patient.lastEncounterDate).toLocaleDateString()}
            </div>
          </div>
          <Badge className={`ml-auto capitalize ${risk}`}>{patient.riskLevel} risk</Badge>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">{patient.primaryCondition}</div>
      </div>

      <PatientTabs patient={data} />
    </div>
  );
}
