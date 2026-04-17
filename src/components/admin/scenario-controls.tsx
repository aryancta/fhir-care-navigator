'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toaster';
import { CheckCircle2, CircleDashed, RefreshCw, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface Scenario {
  id: string;
  name: string;
  description: string;
  riskProfile: 'low' | 'moderate' | 'high';
  dataCompleteness: 'complete' | 'partial' | 'sparse';
  affectedResources: string[];
  highlights: string[];
  isActive: boolean;
}

export function ScenarioControls() {
  const [scenarios, setScenarios] = useState<Scenario[] | null>(null);
  const [applying, setApplying] = useState<string | null>(null);
  const { toast } = useToast();

  const load = async () => {
    const r = await fetch('/api/scenarios').then((r) => r.json());
    setScenarios(r.scenarios);
  };

  useEffect(() => {
    load().catch(() => setScenarios([]));
  }, []);

  const apply = async (id: string) => {
    setApplying(id);
    try {
      const r = await fetch('/api/scenarios/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId: id }),
      }).then((r) => r.json());
      if (r.success) {
        toast({
          title: 'Scenario applied',
          description: `${r.affectedPatients.length} patient(s) highlighted.`,
        });
        await load();
      }
    } finally {
      setApplying(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {scenarios === null &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-lg border border-border/60 bg-card/40" />
          ))}
        {scenarios?.map((s) => (
          <Card
            key={s.id}
            className={cn(
              'relative transition-all',
              s.isActive && 'border-teal-500/50 bg-teal-500/5'
            )}
          >
            <CardContent className="flex h-full flex-col gap-3 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-semibold">{s.name}</div>
                  {s.isActive ? (
                    <Badge variant="success" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 border-border/60 text-muted-foreground">
                      <CircleDashed className="h-3 w-3" /> Inactive
                    </Badge>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    'capitalize',
                    s.riskProfile === 'high'
                      ? 'border-red-500/40 bg-red-500/10 text-red-300'
                      : s.riskProfile === 'moderate'
                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  )}
                >
                  {s.riskProfile} risk
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{s.description}</p>
              <div className="flex flex-wrap gap-1 text-[10px]">
                <Badge variant="outline" className="capitalize border-border/60">
                  data: {s.dataCompleteness}
                </Badge>
                <Badge variant="outline" className="border-border/60">
                  {s.affectedResources.length} affected patient(s)
                </Badge>
              </div>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {s.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-1.5">
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-teal-400" /> {h}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex gap-2">
                <Button
                  size="sm"
                  onClick={() => apply(s.id)}
                  disabled={applying === s.id || s.isActive}
                  className="flex-1"
                  variant={s.isActive ? 'outline' : 'default'}
                >
                  {applying === s.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Applying…
                    </>
                  ) : s.isActive ? (
                    'Active'
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" /> Apply scenario
                    </>
                  )}
                </Button>
                {s.affectedResources.length > 0 && (
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/patients/${s.affectedResources[0]}`}>Preview</Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
