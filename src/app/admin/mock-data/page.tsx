import { ScenarioControls } from '@/components/admin/scenario-controls';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default function AdminMockDataPage() {
  return (
    <div className="container space-y-6 py-6">
      <div>
        <div className="flex items-center gap-2">
          <Badge variant="warning">Demo controls</Badge>
          <span className="text-xs text-muted-foreground">Switch between scripted scenarios for judging and storytelling</span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Mock data & demo scenarios</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Each scenario changes the risk profile and data completeness of the synthetic charts so you can walk through a
          routine visit, a medication conflict case, or a sparse-data escalation case without touching any real code.
        </p>
      </div>
      <ScenarioControls />
    </div>
  );
}
