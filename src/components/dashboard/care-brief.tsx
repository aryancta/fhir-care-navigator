'use client';
import type { BriefSection, CitationRef, Severity } from '@/types/brief';
import { cn } from '@/lib/utils';
import { FileText, Sparkles } from 'lucide-react';

const sevTone: Record<Severity, string> = {
  critical: 'before:bg-red-400',
  moderate: 'before:bg-amber-400',
  informational: 'before:bg-teal-400',
};

interface CareBriefProps {
  summary: string;
  recommendedNextAction: string;
  sections: BriefSection[];
  citations: CitationRef[];
  onCitationClick?: (fhirRef: string) => void;
  patientFriendlySummary?: string | null;
}

export function CareBrief({ summary, recommendedNextAction, sections, citations, onCitationClick }: CareBriefProps) {
  const citationMap = new Map<string, CitationRef>();
  for (const c of citations) citationMap.set(c.fhirRef, c);

  return (
    <article className="rounded-2xl border border-border/60 bg-card/70 p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
        <FileText className="h-3.5 w-3.5" /> Clinician-ready care brief
      </div>

      <div className="rounded-lg border border-teal-500/30 bg-teal-500/5 p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 text-teal-300" />
          <div>
            <div className="text-[10px] uppercase tracking-widest text-teal-300/80">Executive summary</div>
            <p className="mt-1 text-sm leading-relaxed text-foreground">{summary}</p>
            <p className="mt-2 text-sm text-teal-100">
              <span className="font-medium">Next action:</span> {recommendedNextAction}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {sections.map((section) => (
          <section key={section.key}>
            <h3 className="mb-2 text-sm font-semibold tracking-wide text-foreground/90">{section.title}</h3>
            <ul className="space-y-1.5 text-sm">
              {section.bullets.map((b, i) => (
                <li
                  key={i}
                  className={cn(
                    'relative pl-5',
                    b.severity
                      ? `before:absolute before:left-0 before:top-2 before:h-2 before:w-2 before:rounded-full ${sevTone[b.severity]}`
                      : 'before:absolute before:left-0 before:top-2 before:h-1.5 before:w-1.5 before:rounded-full before:bg-muted-foreground/60'
                  )}
                >
                  <span className="text-foreground/90">{b.text}</span>
                  {b.citations?.map((fref) => (
                    <button
                      type="button"
                      key={fref}
                      onClick={() => onCitationClick?.(fref)}
                      className="ml-1.5 inline-flex items-center rounded border border-border/60 bg-background/60 px-1.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:border-teal-500/40 hover:text-teal-300"
                    >
                      {fref}
                    </button>
                  ))}
                  {b.note && <div className="mt-1 text-xs text-muted-foreground">→ {b.note}</div>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
