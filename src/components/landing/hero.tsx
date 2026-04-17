'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="absolute inset-0 dot-grid opacity-30" aria-hidden />
      <div className="container relative grid gap-10 py-16 md:grid-cols-12 md:py-24">
        <motion.div
          className="md:col-span-7"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Badge variant="info" className="mb-5">
            <Sparkles className="h-3 w-3" /> Hackathon build • synthetic FHIR
          </Badge>
          <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl">
            Multi-agent FHIR care briefs,
            <br />
            <span className="bg-gradient-to-r from-teal-300 via-teal-400 to-teal-600 bg-clip-text text-transparent">
              clinician-ready in seconds.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
            FHIR Care Navigator orchestrates a chain of specialized agents that read a patient's chart, flag risks, reconcile
            medications, and check safety — producing a structured, cited brief designed for real clinical workflows.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/dashboard">
                Open the workspace <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/admin/mock-data">Try demo scenarios</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Network className="h-4 w-4 text-teal-400" /> 5 specialized agents
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-amber-400" /> Safety + escalation guardrails
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" /> Source-cited output
            </div>
          </div>
        </motion.div>

        <motion.div
          className="md:col-span-5"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
        >
          <HeroPipelineIllustration />
        </motion.div>
      </div>
    </section>
  );
}

function HeroPipelineIllustration() {
  const agents = [
    { name: 'Context Reader', color: 'from-teal-500/80 to-teal-700/60' },
    { name: 'Clinical Summarizer', color: 'from-sky-500/80 to-sky-700/50' },
    { name: 'Risk & Gap Detector', color: 'from-amber-500/80 to-orange-600/50' },
    { name: 'Medication Reconciler', color: 'from-indigo-500/80 to-indigo-700/50' },
    { name: 'Safety & Completeness', color: 'from-emerald-500/80 to-emerald-700/50' },
  ];
  return (
    <div className="relative rounded-2xl border border-border/60 bg-card/60 p-5 shadow-xl backdrop-blur">
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-teal-500/10 blur-2xl" />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Agent chain</span>
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300">
          live
        </span>
      </div>
      <ul className="mt-4 space-y-2.5">
        {agents.map((a, i) => (
          <motion.li
            key={a.name}
            className="relative flex items-center gap-3 rounded-lg border border-border/60 bg-background/40 px-3 py-2"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * i, duration: 0.3 }}
          >
            <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br ${a.color} text-xs font-semibold text-navy-950`}>
              {i + 1}
            </span>
            <div className="flex-1">
              <div className="text-sm font-medium">{a.name}</div>
              <div className="mt-1 h-1 overflow-hidden rounded bg-border/60">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ delay: 0.15 * i, duration: 1.2, ease: 'easeOut' }}
                  className="h-full bg-teal-400/70"
                />
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
      <div className="mt-4 rounded-md border border-teal-500/30 bg-teal-500/10 px-3 py-2 text-xs text-teal-200">
        Final artifact: <span className="font-medium">Clinician-ready care brief</span> with citations & safety status
      </div>
    </div>
  );
}
