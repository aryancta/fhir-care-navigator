import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const search = url.searchParams.get('search')?.toLowerCase();
  const risk = url.searchParams.get('risk');

  const patients = await prisma.patient.findMany({
    orderBy: { lastName: 'asc' },
    include: { resources: true },
  });

  const mapped = patients.map((p) => {
    const counts: Record<string, number> = {};
    for (const r of p.resources) counts[r.resourceType] = (counts[r.resourceType] ?? 0) + 1;
    return {
      id: p.id,
      name: `${p.firstName} ${p.lastName}`,
      firstName: p.firstName,
      lastName: p.lastName,
      age: p.age,
      sex: p.sex,
      mrn: p.mrn,
      lastEncounterDate: p.lastEncounterDate,
      riskLevel: p.riskLevel,
      primaryCondition: p.primaryCondition,
      resourceCounts: counts,
    };
  });

  const filtered = mapped.filter((p) => {
    if (risk && p.riskLevel !== risk) return false;
    if (search && !`${p.name} ${p.mrn} ${p.primaryCondition}`.toLowerCase().includes(search)) return false;
    return true;
  });

  return NextResponse.json({ patients: filtered });
}
