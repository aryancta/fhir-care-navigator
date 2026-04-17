'use client';
import { Button } from '@/components/ui/button';
import { Copy, Download, Printer, FileJson, RefreshCw, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/toaster';

interface Props {
  briefId: string | null;
  briefText: string;
  briefJson: unknown;
  onRegenerate?: () => void;
  regenerating?: boolean;
  disabled?: boolean;
}

export function ExportActions({ briefId, briefText, briefJson, onRegenerate, regenerating, disabled }: Props) {
  const { toast } = useToast();

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      toast({ title: 'Brief copied', description: 'Pasted into your clipboard.' });
    } catch {
      toast({ title: 'Copy failed', description: 'Clipboard unavailable in this browser.' });
    }
  };

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(briefJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `care-brief-${briefId ?? 'export'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: 'Export complete', description: 'JSON saved to your device.' });
  };

  const print = () => {
    window.print();
  };

  return (
    <div className="no-print sticky bottom-4 z-30 flex items-center gap-2 rounded-xl border border-border/60 bg-card/80 p-2 shadow-lg backdrop-blur">
      <Button onClick={copyBrief} disabled={disabled} size="sm" variant="default">
        <Copy className="h-4 w-4" /> Copy brief
      </Button>
      <Button onClick={downloadJSON} disabled={disabled} size="sm" variant="outline">
        <FileJson className="h-4 w-4" /> Export JSON
      </Button>
      <Button onClick={print} disabled={disabled} size="sm" variant="outline">
        <Printer className="h-4 w-4" /> Print
      </Button>
      {briefId && (
        <Button asChild size="sm" variant="ghost">
          <a href={`/api/briefs/${briefId}/export`} target="_blank" rel="noreferrer">
            <Download className="h-4 w-4" /> Raw export
          </a>
        </Button>
      )}
      <div className="ml-auto">
        <Button onClick={onRegenerate} disabled={regenerating || !onRegenerate} size="sm" variant="subtle">
          {regenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Regenerate
        </Button>
      </div>
    </div>
  );
}
