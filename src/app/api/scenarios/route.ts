import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const scenarios = await prisma.scenario.findMany({ orderBy: { name: 'asc' } });
  return NextResponse.json({
    scenarios: scenarios.map((s) => {
      const preset = JSON.parse(s.presetJson);
      return {
        id: s.id,
        name: s.name,
        description: s.description,
        riskProfile: s.riskProfile,
        dataCompleteness: s.dataCompleteness,
        affectedResources: preset.affectedPatients ?? [],
        highlights: preset.highlights ?? [],
        isActive: s.isActive,
      };
    }),
  });
}
