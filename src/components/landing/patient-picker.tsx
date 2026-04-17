'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, UserRound, ChevronRight, Stethoscope } from 'lucide-react';
import { formatDate } from '@/lib/utils';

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

export function PatientPicker() {
  const [patients, setPatients] = useState<PatientListItem[] | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/patients')
      .then((r) => r.json())
      .then((d) => setPatients(d.patients))
      .catch(() => setPatients([]));
  }, []);

  const filtered = useMemo(() => {
    if (!patients) return [];
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) =>
      `${p.name} ${p.mrn} ${p.primaryCondition}`.toLowerCase().includes(q)
    );
  }, [patients, search]);

  return (
    <section id="patients" className="py-16">
      <div className="container">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 text-xs font-medium uppercase tracking-widest text-teal-400">Step 1</div>
            <h2 className="text-3xl font-semibold tracking-tight">Select a synthetic patient</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              These are entirely synthetic charts that model common clinical scenarios: diabetes, post-MI discharge, polypharmacy, and routine preventive care.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search patients"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {patients === null &&
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-xl border border-border/60 bg-card/40" />
            ))}

          {patients !== null && filtered.length === 0 && (
            <div className="col-span-full rounded-lg border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
              No patients match that search.
            </div>
          )}

          {filtered.map((p) => (
            <PatientCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PatientCard({ p }: { p: PatientListItem }) {
  const riskStyle =
    p.riskLevel === 'high'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : p.riskLevel === 'moderate'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';

  const total = Object.values(p.resourceCounts).reduce((a, b) => a + b, 0);

  return (
    <Card className="group h-full transition-all hover:-translate-y-0.5 hover:border-teal-500/40 hover:shadow-lg">
      <CardContent className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/70 text-teal-300">
              <UserRound className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold">{p.name}</div>
              <div className="text-xs text-muted-foreground">
                {p.age}y {p.sex} • MRN {p.mrn}
              </div>
            </div>
          </div>
          <Badge className={`capitalize ${riskStyle}`}>{p.riskLevel} risk</Badge>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-background/30 px-3 py-2 text-xs">
          <Stethoscope className="h-3.5 w-3.5 text-teal-400" />
          <span className="truncate text-muted-foreground">{p.primaryCondition}</span>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Last encounter {formatDate(p.lastEncounterDate)}</span>
          <span>{total} FHIR resources</span>
        </div>

        <div className="mt-auto flex flex-wrap gap-1.5 text-[10px]">
          {Object.entries(p.resourceCounts)
            .slice(0, 5)
            .map(([k, v]) => (
              <span key={k} className="chip border-border/60 bg-background/50 text-muted-foreground">
                {k} · {v}
              </span>
            ))}
        </div>

        <div className="mt-2 flex items-center gap-2">
          <Button asChild size="sm" className="flex-1">
            <Link href={`/dashboard?patient=${p.id}`}>
              Open in navigator <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/patients/${p.id}`}>Chart</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
