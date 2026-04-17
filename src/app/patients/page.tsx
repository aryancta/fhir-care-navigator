import Link from 'next/link';
import { prisma } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function PatientsIndexPage() {
  const patients = await prisma.patient.findMany({
    orderBy: { lastName: 'asc' },
    include: { _count: { select: { resources: true } } },
  });

  return (
    <div className="container py-6">
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
        <p className="text-sm text-muted-foreground">All synthetic charts available for the demo.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {patients.map((p) => {
          const risk =
            p.riskLevel === 'high'
              ? 'border-red-500/40 bg-red-500/10 text-red-300'
              : p.riskLevel === 'moderate'
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
          return (
            <Card key={p.id}>
              <CardContent className="flex h-full flex-col gap-2 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">
                      {p.firstName} {p.lastName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {p.age}y {p.sex} • MRN {p.mrn}
                    </div>
                  </div>
                  <Badge className={`capitalize ${risk}`}>{p.riskLevel}</Badge>
                </div>
                <div className="text-xs text-muted-foreground">{p.primaryCondition}</div>
                <div className="text-xs text-muted-foreground">
                  Last visit {formatDate(p.lastEncounterDate)} • {p._count.resources} resources
                </div>
                <div className="mt-auto flex gap-2">
                  <Button asChild size="sm" className="flex-1">
                    <Link href={`/dashboard?patient=${p.id}`}>Open</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/patients/${p.id}`}>Chart</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
