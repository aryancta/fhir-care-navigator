import { Badge } from '@/components/ui/badge';
import { FileBarChart2, Pill, AlertCircle, Stethoscope, Calendar, Layers, Activity, Scissors } from 'lucide-react';

const ICONS: Record<string, React.ElementType> = {
  Patient: FileBarChart2,
  Condition: Stethoscope,
  Observation: Activity,
  MedicationRequest: Pill,
  AllergyIntolerance: AlertCircle,
  Encounter: Calendar,
  CarePlan: Layers,
  Procedure: Scissors,
};

export function ResourceStrip({ counts }: { counts: Record<string, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-card/60 p-3">
      <div className="mr-1 pl-1 text-xs text-muted-foreground">
        FHIR resources <span className="ml-1 text-foreground">{total}</span>
      </div>
      {Object.entries(counts).map(([k, v]) => {
        const Icon = ICONS[k] ?? Layers;
        return (
          <Badge key={k} variant="outline" className="gap-1.5 border-border/60 bg-background/50 text-xs">
            <Icon className="h-3.5 w-3.5 text-teal-400" />
            {k} · {v}
          </Badge>
        );
      })}
    </div>
  );
}
