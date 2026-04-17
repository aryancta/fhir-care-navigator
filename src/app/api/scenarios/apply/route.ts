import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

const Body = z.object({ scenarioId: z.string() });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = Body.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });

  const scenario = await prisma.scenario.findUnique({ where: { id: parsed.data.scenarioId } });
  if (!scenario) return NextResponse.json({ error: 'Scenario not found' }, { status: 404 });

  await prisma.scenario.updateMany({ data: { isActive: false }, where: {} });
  await prisma.scenario.update({ data: { isActive: true }, where: { id: scenario.id } });

  const preset = JSON.parse(scenario.presetJson);

  return NextResponse.json({
    success: true,
    activeScenarioId: scenario.id,
    affectedPatients: preset.affectedPatients ?? [],
  });
}
