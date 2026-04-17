'use client';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, AlertTriangle, CircleDashed } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AgentRunOutput, AgentStatus } from '@/types/brief';
import { AGENTS } from '@/lib/constants';

interface Props {
  runs: AgentRunOutput[] | null;
  activeAgent: string | null;
  onSelect?: (agentName: string) => void;
  selected?: string | null;
}

export function AgentPipeline({ runs, activeAgent, onSelect, selected }: Props) {
  const statusFor = (name: string): AgentStatus | 'queued' => {
    const run = runs?.find((r) => r.agentName === name);
    if (run) return run.status;
    if (activeAgent === name) return 'running';
    return 'queued';
  };

  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">Multi-agent pipeline</div>
          <div className="text-xs text-muted-foreground">Click any agent to inspect its structured output.</div>
        </div>
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground">A2A chain</div>
      </div>

      <ol className="grid gap-2 md:grid-cols-5">
        {AGENTS.map((a, i) => {
          const s = statusFor(a.name);
          const run = runs?.find((r) => r.agentName === a.name);
          return (
            <li key={a.name}>
              <button
                type="button"
                onClick={() => onSelect?.(a.name)}
                className={cn(
                  'group flex h-full w-full flex-col items-start gap-2 rounded-lg border p-3 text-left transition-all',
                  selected === a.name ? 'border-teal-500/50 bg-teal-500/5' : 'border-border/60 bg-background/40 hover:border-teal-500/30'
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-secondary/70 text-xs font-semibold text-teal-200">
                      {i + 1}
                    </div>
                    <StatusIcon status={s} />
                  </div>
                  <span className={cn('text-[10px] uppercase tracking-wider', statusColor(s))}>{s}</span>
                </div>
                <div className="text-sm font-medium">{a.name}</div>
                <div className="line-clamp-2 text-[11px] text-muted-foreground">{a.description}</div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded bg-border/60">
                  {s === 'complete' || s === 'warning' ? (
                    <div className={cn('h-full w-full', s === 'warning' ? 'bg-amber-400/70' : 'bg-teal-400/80')} />
                  ) : s === 'running' ? (
                    <motion.div
                      className="h-full bg-teal-400/80"
                      animate={{ width: ['10%', '80%', '40%', '100%'] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  ) : null}
                </div>
                {run?.notes?.length ? (
                  <div className="mt-1 text-[11px] text-amber-300/80">{run.notes[0]}</div>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StatusIcon({ status }: { status: AgentStatus | 'queued' }) {
  switch (status) {
    case 'complete':
      return <CheckCircle2 className="h-4 w-4 text-emerald-400" />;
    case 'warning':
      return <AlertTriangle className="h-4 w-4 text-amber-400" />;
    case 'running':
      return <Loader2 className="h-4 w-4 animate-spin text-teal-400" />;
    case 'failed':
      return <AlertTriangle className="h-4 w-4 text-red-400" />;
    default:
      return <CircleDashed className="h-4 w-4 text-muted-foreground" />;
  }
}

function statusColor(s: AgentStatus | 'queued') {
  switch (s) {
    case 'complete':
      return 'text-emerald-400';
    case 'warning':
      return 'text-amber-400';
    case 'running':
      return 'text-teal-300';
    case 'failed':
      return 'text-red-400';
    default:
      return 'text-muted-foreground';
  }
}
