import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Share2, ShieldCheck, Workflow, FileText, Activity, Microscope } from 'lucide-react';

const features = [
  {
    icon: Share2,
    title: 'FHIR interoperability',
    description:
      'Normalizes Patient, Condition, Observation, MedicationRequest, Allergy, Encounter, CarePlan, and Procedure resources into a working clinical context.',
    accent: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
  },
  {
    icon: Workflow,
    title: 'Agent-to-agent (A2A) chain',
    description:
      'Five specialized agents collaborate sequentially — each has narrow responsibility and passes structured JSON downstream.',
    accent: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
  },
  {
    icon: ShieldCheck,
    title: 'Safety & escalation',
    description:
      'A dedicated safety agent checks for missing data, confidence drops, and escalates instead of overcommitting.',
    accent: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  },
];

const secondary = [
  { icon: FileText, title: 'Structured brief', description: 'Snapshot, issues, trends, meds, risks, next actions, safety.' },
  { icon: Activity, title: 'Source traceability', description: 'Every claim cites the FHIR resource that supports it.' },
  { icon: Microscope, title: 'Operational tool', description: 'Built to feel like a real workflow product — not a chatbot.' },
];

export function FeatureGrid() {
  return (
    <section className="border-b border-border/60 py-16">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 text-xs font-medium uppercase tracking-widest text-teal-400">Why it matters</div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Interoperable, specialized, safe.</h2>
          <p className="mt-3 text-muted-foreground">
            Care coordinators shouldn't have to piece together a chart from scratch. Navigator turns raw FHIR into an action-ready brief.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="transition-shadow hover:shadow-lg">
              <CardHeader>
                <div
                  className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border ${f.accent}`}
                >
                  <f.icon className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">{f.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">{f.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {secondary.map((f) => (
            <div
              key={f.title}
              className="flex items-start gap-3 rounded-lg border border-border/60 bg-card/40 p-4"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary/60 text-teal-300">
                <f.icon className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium">{f.title}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{f.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
