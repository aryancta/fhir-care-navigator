'use client';
import type { RiskItem } from '@/types/brief';
import { SEVERITY_STYLES, SEVERITY_LABEL } from '@/lib/constants';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  risks: RiskItem[];
  onCite?: (fhirRef: string) => void;
}

export function RiskPanel({ risks, onCite }: Props) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60">
      <div className="border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          <span className="text-sm font-semibold">Risks & care gaps</span>
          <span className="ml-auto text-xs text-muted-foreground">{risks.length} item{risks.length === 1 ? '' : 's'}</span>
        </div>
      </div>
      <div className="divide-y divide-border/60">
        {risks.length === 0 && (
          <div className="p-4 text-sm text-muted-foreground">No risk items detected.</div>
        )}
        {risks.map((r) => (
          <div key={r.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className={cn('chip', SEVERITY_STYLES[r.severity])}>{SEVERITY_LABEL[r.severity]}</span>
                  <span className="text-xs text-muted-foreground">{r.category}</span>
                </div>
                <div className="mt-1 text-sm font-medium">{r.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{r.description}</div>
              </div>
              {r.trend && r.trend.length > 1 && <Sparkline values={r.trend} />}
            </div>
            <div className="mt-2 rounded-md border border-border/60 bg-background/40 p-2 text-xs text-foreground/80">
              <div>
                <span className="text-muted-foreground">Why:</span> {r.rationale}
              </div>
              <div className="mt-1">
                <span className="text-muted-foreground">Suggested action:</span> {r.suggestedAction}
              </div>
            </div>
            {r.citations.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {r.citations.map((c) => (
                  <button
                    key={c}
                    onClick={() => onCite?.(c)}
                    className="rounded border border-border/60 bg-background/60 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:text-teal-300"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const w = 80;
  const h = 28;
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(0.01, max - min);
  const step = w / (values.length - 1);
  const points = values.map((v, i) => `${i * step},${h - ((v - min) / range) * (h - 2) - 1}`).join(' ');
  const last = values[values.length - 1];
  const prev = values[values.length - 2];
  const rising = last > prev;
  return (
    <svg width={w} height={h} className="flex-shrink-0">
      <polyline
        points={points}
        fill="none"
        stroke={rising ? '#f59e0b' : '#34d399'}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
