import { Badge } from '@/components/ui/badge';
import { RawJsonViewer } from './raw-json-viewer';
import { formatDate } from '@/lib/utils';

interface Props {
  resource: {
    id: string;
    resourceType: string;
    fhirId: string;
    summary: string;
    lastUpdated: string;
    json: unknown;
  };
}

export function FhirResourceCard({ resource }: Props) {
  return (
    <div className="rounded-lg border border-border/60 bg-card/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="info">{resource.resourceType}</Badge>
            <span className="text-xs text-muted-foreground">id {resource.fhirId}</span>
          </div>
          <div className="mt-1 text-sm">{resource.summary}</div>
        </div>
        <div className="text-xs text-muted-foreground">Updated {formatDate(resource.lastUpdated)}</div>
      </div>
      <div className="mt-3">
        <RawJsonViewer data={resource.json} />
      </div>
    </div>
  );
}
