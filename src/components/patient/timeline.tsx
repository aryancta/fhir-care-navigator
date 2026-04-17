import type { TimelineEvent } from '@/types/fhir';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function Timeline({ events }: { events: TimelineEvent[] }) {
  if (!events.length) {
    return <div className="text-sm text-muted-foreground">No timeline events available.</div>;
  }
  return (
    <ol className="relative border-l border-border/60 pl-6">
      {events.map((e) => (
        <li key={e.id} className="mb-5 last:mb-0">
          <span
            className={cn(
              'absolute -left-[7px] mt-1 flex h-3 w-3 items-center justify-center rounded-full ring-4 ring-background',
              e.severity === 'critical' ? 'bg-red-400' : e.severity === 'warning' ? 'bg-amber-400' : 'bg-teal-400'
            )}
          />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatDate(e.date)}</span>
            <span className="chip border-border/60 bg-background/60">{e.type}</span>
          </div>
          <div className="mt-0.5 text-sm font-medium">{e.title}</div>
          {e.description && <div className="text-xs text-muted-foreground">{e.description}</div>}
        </li>
      ))}
    </ol>
  );
}
