'use client';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { CitationRef } from '@/types/brief';
import { groupCitationsByResourceType } from '@/lib/citations';
import { formatDateTime } from '@/lib/utils';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  citations: CitationRef[];
  activeRef: string | null;
  resourcesById: Record<string, { json: unknown; summary: string; lastUpdated: string }>;
}

export function SourceDrawer({ open, onOpenChange, citations, activeRef, resourcesById }: Props) {
  const grouped = groupCitationsByResourceType(citations);
  const active = citations.find((c) => c.fhirRef === activeRef);
  const resource = active ? resourcesById[active.resourceId] : null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-w-2xl">
        <DrawerHeader>
          <DrawerTitle>Source traceability</DrawerTitle>
          <DrawerDescription>
            {active
              ? `Evidence supporting the statement in section "${active.sectionKey}".`
              : 'Browse FHIR resources cited across the generated brief.'}
          </DrawerDescription>
        </DrawerHeader>

        <ScrollArea className="h-[calc(100vh-8rem)] pr-3">
          {active && resource && (
            <div className="mb-4 rounded-lg border border-teal-500/30 bg-teal-500/5 p-4">
              <div className="text-[10px] uppercase tracking-widest text-teal-300/80">Active citation</div>
              <div className="mt-1 text-sm font-medium">{active.fhirRef}</div>
              <div className="mt-1 text-xs text-muted-foreground">{resource.summary}</div>
              <div className="mt-2 rounded-md border border-border/60 bg-background/40 p-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Claim:</span> {active.claim}
                </div>
                <div className="mt-1">
                  <span className="text-muted-foreground">Evidence:</span> {active.evidence}
                </div>
                <div className="mt-1">
                  <span className="text-muted-foreground">Confidence:</span> {Math.round(active.confidence * 100)}%
                </div>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                  Show raw FHIR JSON
                </summary>
                <pre className="mt-2 max-h-72 overflow-auto rounded-md border border-border/60 bg-background/60 p-3 text-[11px] leading-relaxed text-teal-100">
                  {JSON.stringify(resource.json, null, 2)}
                </pre>
              </details>
            </div>
          )}

          <div>
            <div className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Sources by resource type
            </div>
            {Object.keys(grouped).length === 0 ? (
              <div className="text-sm text-muted-foreground">No citations yet.</div>
            ) : (
              Object.entries(grouped).map(([rt, list]) => (
                <div key={rt} className="mb-3">
                  <div className="mb-1 text-xs text-muted-foreground">{rt}</div>
                  <ul className="space-y-1">
                    {list.map((c) => {
                      const r = resourcesById[c.resourceId];
                      return (
                        <li
                          key={c.fhirRef + c.sectionKey}
                          className="rounded-md border border-border/60 bg-background/40 p-2 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{c.fhirRef}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {r ? formatDateTime(r.lastUpdated) : ''}
                            </span>
                          </div>
                          <div className="mt-0.5 text-muted-foreground">{r?.summary ?? c.evidence}</div>
                          <div className="mt-0.5 text-[10px] italic text-teal-300/80">cited in: {c.sectionKey}</div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  );
}
