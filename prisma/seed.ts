import { PrismaClient } from '@prisma/client';
import { SYNTHETIC_PATIENTS, DEMO_SCENARIOS } from '../src/lib/mock-data';
import { normalizeBundle } from '../src/lib/fhir';
import { calcAge } from '../src/lib/utils';

const prisma = new PrismaClient();

async function main() {
  console.log('[seed] Clearing existing demo data…');
  await prisma.briefCitation.deleteMany();
  await prisma.agentRun.deleteMany();
  await prisma.brief.deleteMany();
  await prisma.fHIRResource.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.scenario.deleteMany();

  for (const patient of SYNTHETIC_PATIENTS) {
    console.log(`[seed] Creating patient ${patient.firstName} ${patient.lastName}`);
    await prisma.patient.create({
      data: {
        id: patient.id,
        mrn: patient.mrn,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dob: patient.dob,
        sex: patient.sex,
        age: calcAge(patient.dob),
        riskLevel: patient.riskLevel,
        lastEncounterDate: patient.lastEncounterDate,
        primaryCondition: patient.primaryCondition,
      },
    });

    const normalized = normalizeBundle(patient.bundle);
    for (const n of normalized) {
      await prisma.fHIRResource.create({
        data: {
          patientId: patient.id,
          resourceType: n.resourceType,
          fhirId: n.fhirId,
          version: n.raw.meta?.versionId ?? '1',
          lastUpdated: new Date(n.lastUpdated),
          json: JSON.stringify(n.raw),
          summary: n.summary,
          category: n.category,
        },
      });
    }
  }

  for (const s of DEMO_SCENARIOS) {
    await prisma.scenario.create({
      data: {
        id: s.id,
        name: s.name,
        description: s.description,
        riskProfile: s.riskProfile,
        dataCompleteness: s.dataCompleteness,
        presetJson: JSON.stringify(s),
        isActive: s.id === 'scn-routine',
      },
    });
  }

  console.log('[seed] Done.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
