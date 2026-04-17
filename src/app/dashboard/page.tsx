import { Suspense } from 'react';
import { DashboardWorkspace } from './workspace';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  return (
    <div className="container py-6">
      <Suspense fallback={<div className="py-10 text-sm text-muted-foreground">Loading…</div>}>
        <DashboardWorkspace />
      </Suspense>
    </div>
  );
}
