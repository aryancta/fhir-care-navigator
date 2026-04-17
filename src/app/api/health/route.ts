import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'fhir-care-navigator',
    timestamp: new Date().toISOString(),
  });
}
