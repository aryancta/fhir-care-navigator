import { Hero } from '@/components/landing/hero';
import { FeatureGrid } from '@/components/landing/feature-grid';
import { PatientPicker } from '@/components/landing/patient-picker';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <>
      <Hero />
      <FeatureGrid />
      <ArchitectureDiagram />
      <PatientPicker />
      <PrivacyFooter />
    </>
  );
}

function ArchitectureDiagram() {
  const stages = [
    { label: 'FHIR bundle', desc: 'Synthetic Patient + resources' },
    { label: 'Context Reader', desc: 'Normalize + index' },
    { label: 'Summarizer', desc: 'Snapshot & trends' },
    { label: 'Risk/Gap', desc: 'Detect & rank' },
    { label: 'Med Reconciler', desc: 'Cross-check meds' },
    { label: 'Safety agent', desc: 'Confidence + escalation' },
    { label: 'Care brief', desc: 'Cited, exportable' },
  ];
  return (
    <section className="border-b border-border/60 py-16">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-2 text-xs font-medium uppercase tracking-widest text-teal-400">Architecture</div>
          <h2 className="text-3xl font-semibold tracking-tight">A2A agent chain over FHIR-aware context</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Each agent is narrow and verifiable. Context flows left-to-right; the safety agent gates the final output.
          </p>
        </div>
        <div className="mt-8 overflow-x-auto scrollbar-thin">
          <div className="flex min-w-max items-stretch gap-2 px-2">
            {stages.map((s, i) => (
              <div key={s.label} className="flex items-stretch gap-2">
                <div className="flex w-40 flex-col rounded-lg border border-border/60 bg-card/60 p-3">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">stage {i + 1}</div>
                  <div className="mt-1 text-sm font-medium">{s.label}</div>
                  <div className="mt-0.5 text-xs text-muted-foreground">{s.desc}</div>
                </div>
                {i < stages.length - 1 && (
                  <div className="flex items-center">
                    <ArrowRight className="h-4 w-4 text-teal-400" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PrivacyFooter() {
  return (
    <section className="py-12">
      <div className="container">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm text-amber-100/90">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 h-2 w-2 rounded-full bg-amber-400" />
            <div>
              <div className="font-medium">Synthetic demo, no PHI</div>
              <p className="mt-1 text-amber-200/80">
                This environment uses entirely fictional patients for hackathon judging. Nothing in this app should be used for
                clinical decisions. The safety agent escalates whenever confidence is low or data is missing.{' '}
                <Link href="/admin/mock-data" className="underline">
                  Try demo scenarios
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
