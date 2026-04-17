import type { BriefPayload } from '@/types/brief';

export interface ExportPayload {
  brief: BriefPayload;
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dob: string;
    mrn: string;
    sex: string;
    age: number;
  };
  sources: Array<{
    id: string;
    resourceType: string;
    fhirId: string;
    summary: string;
    lastUpdated: string;
  }>;
  generatedAt: string;
}
