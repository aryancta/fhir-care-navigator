import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import type { SafetyStatus } from '@/types/brief';
import { pct } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface SafetyBannerProps {
  status: SafetyStatus;
  confidence: number;
  checklist: Array<{ label: string; status: 'ok' | 'missing' | 'warning' }>;
}

export function SafetyBanner({ status, confidence, checklist }: SafetyBannerProps) {
  const tone =
    status === 'safe'
      ? {
          bg: 'border-emerald-500/40 bg-emerald-500/5',
          text: 'text-emerald-200',
          title: 'Safe to share',
          icon: <ShieldCheck className="h-5 w-5 text-emerald-400" />,
          sub: 'All routine safety checks passed.',
        }
      : status === 'review-needed'
        ? {
            bg: 'border-amber-500/40 bg-amber-500/5',
            text: 'text-amber-200',
            title: 'Needs clinician review',
            icon: <AlertTriangle className="h-5 w-5 text-amber-400" />,
            sub: 'Confidence lowered by missing data or moderate-risk findings.',
          }
        : {
            bg: 'border-red-500/40 bg-red-500/5',
            text: 'text-red-200',
            title: 'Escalate — do not act without clinician',
            icon: <ShieldAlert className="h-5 w-5 text-red-400" />,
            sub: 'Multiple critical findings detected. Human clinician must review this brief.',
          };

  const missing = checklist.filter((c) => c.status === 'missing');

  return (
    <div className={cn('rounded-2xl border p-4', tone.bg)}>
      <div className="flex flex-wrap items-start gap-3">
        <div className={cn('mt-0.5', tone.text)}>{tone.icon}</div>
        <div className="flex-1">
          <div className={cn('text-sm font-semibold', tone.text)}>{tone.title}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">{tone.sub}</div>
          {missing.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1 text-[10px]">
              {missing.map((m) => (
                <span
                  key={m.label}
                  className="chip border-amber-500/40 bg-amber-500/10 text-amber-200"
                >
                  Missing: {m.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Confidence</div>
            <div className="text-lg font-semibold">{pct(confidence)}</div>
          </div>
          <ConfidenceDial value={confidence} />
        </div>
      </div>
    </div>
  );
}

function ConfidenceDial({ value }: { value: number }) {
  const pctVal = Math.min(1, Math.max(0, value));
  const size = 56;
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pctVal);
  const tone = pctVal >= 0.8 ? '#34d399' : pctVal >= 0.6 ? '#f59e0b' : '#ef4444';
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="hsl(var(--border))" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={tone}
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
      />
    </svg>
  );
}
