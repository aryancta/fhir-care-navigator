'use client';
import type { MedicationRow } from '@/types/brief';
import { cn } from '@/lib/utils';
import { Pill, AlertCircle } from 'lucide-react';

interface Props {
  rows: MedicationRow[];
  onCite?: (fhirRef: string) => void;
}

export function MedicationTable({ rows, onCite }: Props) {
  const flagged = rows.filter((r) => r.concernLevel !== 'none').length;
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60">
      <div className="flex flex-wrap items-center gap-4 border-b border-border/60 p-4">
        <div className="flex items-center gap-2">
          <Pill className="h-4 w-4 text-teal-400" />
          <span className="text-sm font-semibold">Medication reconciliation</span>
        </div>
        <div className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            Active <span className="font-semibold text-foreground">{rows.length}</span>
          </span>
          <span>
            Flagged <span className={cn('font-semibold', flagged > 0 ? 'text-amber-300' : 'text-foreground')}>{flagged}</span>
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border/60 text-xs text-muted-foreground">
              <th className="px-4 py-2 font-medium">Medication</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Source</th>
              <th className="px-4 py-2 font-medium">Concern</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-sm text-muted-foreground">
                  No active medications.
                </td>
              </tr>
            )}
            {rows.map((r, i) => (
              <tr
                key={r.source + i}
                className={cn(
                  'border-b border-border/40',
                  r.concernLevel === 'critical' && 'bg-red-500/5',
                  r.concernLevel === 'moderate' && 'bg-amber-500/5'
                )}
              >
                <td className="px-4 py-2 font-medium">{r.name}</td>
                <td className="px-4 py-2 capitalize text-muted-foreground">{r.status}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => onCite?.(r.source)}
                    className="rounded border border-border/60 bg-background/60 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:text-teal-300"
                  >
                    {r.source}
                  </button>
                </td>
                <td className="px-4 py-2">
                  {r.concern ? (
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs',
                        r.concernLevel === 'critical'
                          ? 'border-red-500/40 bg-red-500/10 text-red-300'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      )}
                    >
                      <AlertCircle className="h-3 w-3" /> {r.concern}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
