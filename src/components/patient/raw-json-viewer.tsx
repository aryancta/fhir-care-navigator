'use client';
import { useState } from 'react';
import { ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { useToast } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';

export function RawJsonViewer({ data, defaultOpen = false }: { data: unknown; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { toast } = useToast();
  const text = JSON.stringify(data, null, 2);
  return (
    <div className="rounded-md border border-border/60 bg-background/60">
      <div className="flex items-center justify-between px-3 py-2 text-xs">
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 text-muted-foreground hover:text-foreground">
          {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          Raw JSON
        </button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied resource JSON' }));
          }}
        >
          <Copy className="h-3 w-3" />
          Copy
        </Button>
      </div>
      {open && (
        <pre className="max-h-80 overflow-auto border-t border-border/60 p-3 text-[11px] leading-relaxed text-teal-100">
          {highlightJson(text)}
        </pre>
      )}
    </div>
  );
}

function highlightJson(text: string): React.ReactNode {
  const parts = text.split(/(".*?"(?=\s*:)|".*?"|\btrue\b|\bfalse\b|\bnull\b|-?\d+(?:\.\d+)?)/g);
  return parts.map((p, i) => {
    if (/^".*"$/.test(p)) {
      const isKey = text.indexOf(p + ':') >= 0;
      return (
        <span key={i} className={isKey ? 'text-sky-300' : 'text-teal-200'}>
          {p}
        </span>
      );
    }
    if (/^(true|false|null)$/.test(p)) return <span key={i} className="text-amber-300">{p}</span>;
    if (/^-?\d/.test(p)) return <span key={i} className="text-pink-300">{p}</span>;
    return <span key={i}>{p}</span>;
  });
}
