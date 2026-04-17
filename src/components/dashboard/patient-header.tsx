import { Badge } from '@/components/ui/badge';
import { UserRound, ClipboardCheck, CalendarClock } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface PatientHeaderProps {
  patient: {
    firstName: string;
    lastName: string;
    age: number;
    sex: string;
    mrn: string;
    riskLevel: 'low' | 'moderate' | 'high';
    primaryCondition: string;
    lastEncounterDate: string;
  };
  mode: string;
}

export function PatientHeader({ patient, mode }: PatientHeaderProps) {
  const risk =
    patient.riskLevel === 'high'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : patient.riskLevel === 'moderate'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-teal-500/40 to-teal-900/40 text-teal-200">
          <UserRound className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-[220px]">
          <div className="flex items-center gap-2">
            <div className="text-lg font-semibold">
              {patient.firstName} {patient.lastName}
            </div>
            <Badge className={`capitalize ${risk}`}>{patient.riskLevel} risk</Badge>
          </div>
          <div className="mt-0.5 text-sm text-muted-foreground">
            {patient.age}y {patient.sex} • MRN {patient.mrn}
          </div>
        </div>

        <div className="hidden min-w-[200px] flex-col gap-1 rounded-lg border border-border/60 bg-background/40 px-3 py-2 md:flex">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ClipboardCheck className="h-3.5 w-3.5" /> Primary concern
          </div>
          <div className="text-sm">{patient.primaryCondition}</div>
        </div>

        <div className="hidden min-w-[200px] flex-col gap-1 rounded-lg border border-border/60 bg-background/40 px-3 py-2 md:flex">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" /> Last encounter
          </div>
          <div className="text-sm">{formatDate(patient.lastEncounterDate)}</div>
        </div>

        <div className="ml-auto flex items-center gap-2 rounded-md border border-teal-500/30 bg-teal-500/10 px-3 py-1.5 text-xs text-teal-200">
          mode: <span className="font-medium capitalize">{mode.replace('-', ' ')}</span>
        </div>
      </div>
    </div>
  );
}
