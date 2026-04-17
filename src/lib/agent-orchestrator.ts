import type {
  AgentRunOutput,
  BriefPayload,
  BriefSection,
  CitationRef,
  MedicationRow,
  RiskItem,
  Severity,
} from '@/types/brief';
import type { AgentContext } from './agent-context';
import type { FHIRObservation } from '@/types/fhir';

/* ---------------------------------------------------------------
   Utility helpers shared across agents
   --------------------------------------------------------------- */

function citation(
  ctx: AgentContext,
  fhirRef: string,
  sectionKey: string,
  claim: string,
  evidence: string,
  confidence = 0.9
): CitationRef | null {
  const normalized = ctx.resourceIndex.get(fhirRef);
  if (!normalized) return null;
  return {
    resourceId: normalized.id,
    fhirRef,
    resourceType: normalized.resourceType,
    claim,
    evidence,
    confidence,
    sectionKey,
  };
}

function latestBP(ctx: AgentContext) {
  const bps = ctx.observations.filter(
    (o) => o.code?.text?.toLowerCase().includes('blood pressure') || o.code?.coding?.[0]?.code === '85354-9'
  );
  if (!bps.length) return null;
  bps.sort((a, b) => new Date(b.effectiveDateTime ?? 0).getTime() - new Date(a.effectiveDateTime ?? 0).getTime());
  const latest = bps[0];
  const sys = latest.component?.find((c) => /systolic/i.test(c.code?.text ?? ''))?.valueQuantity?.value;
  const dia = latest.component?.find((c) => /diastolic/i.test(c.code?.text ?? ''))?.valueQuantity?.value;
  return { sys, dia, date: latest.effectiveDateTime, id: latest.id };
}

function findObservations(ctx: AgentContext, matcher: RegExp): FHIRObservation[] {
  return ctx.observations
    .filter((o) => matcher.test(o.code?.text ?? ''))
    .sort((a, b) => new Date(b.effectiveDateTime ?? 0).getTime() - new Date(a.effectiveDateTime ?? 0).getTime());
}

function severityRank(s: Severity) {
  return { critical: 0, moderate: 1, informational: 2 }[s];
}

function now() {
  return new Date().toISOString();
}

/* ---------------------------------------------------------------
   Agent 1 — Context Reader
   --------------------------------------------------------------- */

export function runContextReader(ctx: AgentContext): AgentRunOutput {
  const startedAt = now();
  const counts: Record<string, number> = {};
  for (const r of ctx.resources) counts[r.resourceType] = (counts[r.resourceType] ?? 0) + 1;

  const notes: string[] = [];
  if (!counts['Observation']) notes.push('No Observation resources found — labs or vitals may be missing.');
  if (!counts['Encounter']) notes.push('No Encounter resources found — visit history unavailable.');
  if (!counts['MedicationRequest']) notes.push('No active medication requests parsed.');

  return {
    agentName: 'Context Reader',
    status: notes.length ? 'warning' : 'complete',
    startedAt,
    completedAt: now(),
    output: {
      resourceCount: ctx.resources.length,
      breakdown: counts,
      patientId: ctx.patient.id,
      lastEncounter: ctx.patient.lastEncounterDate,
      mode: ctx.mode,
    },
    notes,
  };
}

/* ---------------------------------------------------------------
   Agent 2 — Clinical Summarizer
   --------------------------------------------------------------- */

export function runClinicalSummarizer(ctx: AgentContext): {
  run: AgentRunOutput;
  sections: BriefSection[];
  summary: string;
  citations: CitationRef[];
  recentTrends: { label: string; series: number[]; latest: string; direction: 'up' | 'down' | 'flat' }[];
} {
  const startedAt = now();
  const citations: CitationRef[] = [];
  const sections: BriefSection[] = [];

  /* Patient snapshot */
  const snapshot: BriefSection = {
    key: 'snapshot',
    title: 'Patient Snapshot',
    bullets: [],
  };
  snapshot.bullets.push({
    text: `${ctx.patient.firstName} ${ctx.patient.lastName}, ${ctx.patient.age}y ${ctx.patient.sex} (MRN ${ctx.patient.mrn}).`,
    citations: [`Patient/${ctx.patient.id}`],
  });
  snapshot.bullets.push({
    text: `Primary concern: ${ctx.patient.primaryCondition}.`,
  });
  snapshot.bullets.push({
    text: `Last encounter: ${new Date(ctx.patient.lastEncounterDate).toLocaleDateString()}.`,
  });

  /* Active problems */
  const issues: BriefSection = { key: 'issues', title: 'Active Issues', bullets: [] };
  const activeConds = ctx.conditions.filter((c) => {
    const code = c.clinicalStatus?.coding?.[0]?.code;
    return !code || code === 'active';
  });
  if (activeConds.length === 0) {
    issues.bullets.push({
      text: 'No active problems documented.',
      severity: 'informational',
      note: 'Clinician should confirm problem list accuracy.',
    });
  } else {
    for (const c of activeConds.slice(0, 6)) {
      const ref = `Condition/${c.id}`;
      const label = c.code?.text ?? 'Condition';
      const onset = c.onsetDateTime ? ` • since ${new Date(c.onsetDateTime).getFullYear()}` : '';
      issues.bullets.push({ text: `${label}${onset}`, citations: [ref] });
      const cite = citation(ctx, ref, 'issues', label, `Active condition recorded in chart${onset}.`);
      if (cite) citations.push(cite);
    }
  }

  /* Recent trends */
  const trends: { label: string; series: number[]; latest: string; direction: 'up' | 'down' | 'flat' }[] = [];
  const a1cSeries = findObservations(ctx, /a1c|hemoglobin/i);
  if (a1cSeries.length >= 2) {
    const values = a1cSeries
      .slice()
      .reverse()
      .map((o) => o.valueQuantity?.value ?? 0);
    const latest = a1cSeries[0].valueQuantity?.value ?? 0;
    const prev = a1cSeries[1].valueQuantity?.value ?? 0;
    const direction = latest > prev + 0.1 ? 'up' : latest < prev - 0.1 ? 'down' : 'flat';
    trends.push({
      label: 'Hemoglobin A1c',
      series: values,
      latest: `${latest}% (prior ${prev}%)`,
      direction,
    });
  }

  const bp = latestBP(ctx);
  const trendsSection: BriefSection = { key: 'trends', title: 'Recent Trends', bullets: [] };
  if (trends.length) {
    for (const t of trends) {
      trendsSection.bullets.push({
        text: `${t.label} trending ${t.direction === 'up' ? '↑ upward' : t.direction === 'down' ? '↓ downward' : 'flat'} — latest ${t.latest}.`,
        severity: t.direction === 'up' && t.label.includes('A1c') ? 'moderate' : 'informational',
      });
    }
  }
  if (bp?.sys && bp?.dia) {
    const ref = `Observation/${bp.id}`;
    trendsSection.bullets.push({
      text: `Most recent BP ${bp.sys}/${bp.dia} mmHg on ${new Date(bp.date ?? '').toLocaleDateString()}.`,
      severity: bp.sys >= 140 || bp.dia >= 90 ? 'moderate' : 'informational',
      citations: [ref],
    });
    const cite = citation(ctx, ref, 'trends', `BP ${bp.sys}/${bp.dia}`, 'Most recent blood pressure reading.');
    if (cite) citations.push(cite);
  }
  if (trendsSection.bullets.length === 0) {
    trendsSection.bullets.push({ text: 'No recent quantitative trends available.', severity: 'informational' });
  }

  sections.push(snapshot, issues, trendsSection);

  const summary = `${ctx.patient.firstName} ${ctx.patient.lastName} is a ${ctx.patient.age}y ${ctx.patient.sex} presenting for ${ctx.mode.replace(
    '-',
    ' '
  )} with ${activeConds.length} active problem${activeConds.length === 1 ? '' : 's'}${
    ctx.patient.primaryCondition ? `; focal concern ${ctx.patient.primaryCondition.toLowerCase()}` : ''
  }.`;

  return {
    summary,
    sections,
    citations,
    recentTrends: trends,
    run: {
      agentName: 'Clinical Summarizer',
      status: 'complete',
      startedAt,
      completedAt: now(),
      output: {
        activeConditionCount: activeConds.length,
        trends: trends.map((t) => ({ label: t.label, direction: t.direction, latest: t.latest })),
        sectionsProduced: sections.map((s) => s.key),
      },
    },
  };
}

/* ---------------------------------------------------------------
   Agent 3 — Risk & Gap Detector
   --------------------------------------------------------------- */

export function runRiskDetector(ctx: AgentContext): {
  run: AgentRunOutput;
  risks: RiskItem[];
  citations: CitationRef[];
  riskSection: BriefSection;
} {
  const startedAt = now();
  const risks: RiskItem[] = [];
  const citations: CitationRef[] = [];

  /* BP uncontrolled */
  const bp = latestBP(ctx);
  if (bp && (bp.sys ?? 0) >= 140) {
    const ref = `Observation/${bp.id}`;
    risks.push({
      id: 'risk-bp',
      title: 'Uncontrolled blood pressure',
      description: `Most recent reading ${bp.sys}/${bp.dia} mmHg exceeds target for adults with comorbidities.`,
      severity: (bp.sys ?? 0) >= 160 ? 'critical' : 'moderate',
      category: 'Cardiovascular',
      rationale: 'Sustained systolic ≥140 mmHg elevates cardiovascular and renal risk, especially with concurrent DM/CKD.',
      evidence: `BP ${bp.sys}/${bp.dia} mmHg on ${new Date(bp.date ?? '').toLocaleDateString()}.`,
      suggestedAction: 'Confirm adherence, consider intensifying antihypertensive therapy, and schedule 2-week recheck.',
      citations: [ref],
      trend: [bp.sys ?? 0],
      trendLabel: 'BP systolic',
    });
    const c = citation(ctx, ref, 'risks', 'Uncontrolled BP', 'Systolic ≥140 threshold exceeded.');
    if (c) citations.push(c);
  }

  /* A1c uncontrolled / rising */
  const a1cList = findObservations(ctx, /a1c/i);
  if (a1cList.length >= 1) {
    const latest = a1cList[0];
    const val = latest.valueQuantity?.value ?? 0;
    if (val >= 8) {
      const ref = `Observation/${latest.id}`;
      risks.push({
        id: 'risk-a1c',
        title: 'Glycemic control off target',
        description: `A1c ${val}% exceeds the 7% target; trending worse over recent checks.`,
        severity: val >= 9 ? 'critical' : 'moderate',
        category: 'Endocrine',
        rationale: 'Sustained A1c ≥8% increases microvascular complication risk and suggests therapy intensification is needed.',
        evidence: `A1c ${val}% on ${new Date(latest.effectiveDateTime ?? '').toLocaleDateString()}.`,
        suggestedAction: 'Review medication adherence, consider GLP-1 or SGLT2 if appropriate, reinforce diabetes education.',
        citations: [ref],
        trend: a1cList
          .slice(0, 4)
          .reverse()
          .map((o) => o.valueQuantity?.value ?? 0),
        trendLabel: 'A1c',
      });
      const c = citation(ctx, ref, 'risks', 'A1c off target', `Latest A1c ${val}%`);
      if (c) citations.push(c);
    }
  }

  /* eGFR — renal */
  const egfr = findObservations(ctx, /egfr/i)[0];
  if (egfr) {
    const v = egfr.valueQuantity?.value ?? 0;
    if (v < 60) {
      const ref = `Observation/${egfr.id}`;
      risks.push({
        id: 'risk-egfr',
        title: 'Reduced kidney function',
        description: `eGFR ${v} mL/min/1.73m² indicates CKD; review renally cleared drugs.`,
        severity: v < 45 ? 'critical' : 'moderate',
        category: 'Renal',
        rationale: 'eGFR <60 warrants dose review of metformin, SGLT2, and contrast-requiring studies.',
        evidence: `eGFR ${v} on ${new Date(egfr.effectiveDateTime ?? '').toLocaleDateString()}.`,
        suggestedAction: 'Review renal dosing, order urine ACR if not recent, consider nephrology referral if eGFR <45.',
        citations: [ref],
      });
      const c = citation(ctx, ref, 'risks', 'Reduced eGFR', `eGFR ${v}.`);
      if (c) citations.push(c);
    }
  }

  /* Care gaps — unresolved careplan activities */
  for (const cp of ctx.carePlans) {
    for (const act of cp.activity ?? []) {
      if (act.detail?.status === 'not-started' && act.detail?.description) {
        risks.push({
          id: `risk-careplan-${cp.id}-${act.detail.description.slice(0, 10)}`,
          title: 'Open care plan item',
          description: `${act.detail.description} is not started.`,
          severity: 'informational',
          category: 'Care coordination',
          rationale: 'Unaddressed care plan items often indicate preventive or follow-up gaps.',
          evidence: `${cp.title ?? 'Care plan'} — status "${act.detail.status}".`,
          suggestedAction: 'Schedule or assign to the care coordinator during next huddle.',
          citations: [`CarePlan/${cp.id}`],
        });
      }
    }
  }

  /* Missing data check — sparse chart */
  if (ctx.observations.length < 2) {
    risks.push({
      id: 'risk-missing-labs',
      title: 'Missing recent labs or vitals',
      description: 'No recent quantitative observations are available in the chart for this patient.',
      severity: 'moderate',
      category: 'Data completeness',
      rationale: 'Without recent vitals or labs, risk stratification is limited.',
      evidence: `${ctx.observations.length} observation resources in bundle.`,
      suggestedAction: 'Order baseline labs and record vitals at next visit.',
      citations: [],
    });
  }

  risks.sort((a, b) => severityRank(a.severity) - severityRank(b.severity));

  const riskSection: BriefSection = {
    key: 'risks',
    title: 'Risks & Care Gaps',
    bullets: risks.slice(0, 8).map((r) => ({
      text: `${r.title} — ${r.description}`,
      severity: r.severity,
      citations: r.citations,
      note: r.suggestedAction,
    })),
  };
  if (risks.length === 0) {
    riskSection.bullets.push({ text: 'No significant risks detected by rules.', severity: 'informational' });
  }

  return {
    risks,
    citations,
    riskSection,
    run: {
      agentName: 'Risk & Gap Detector',
      status: risks.some((r) => r.severity === 'critical') ? 'warning' : 'complete',
      startedAt,
      completedAt: now(),
      output: {
        risksFound: risks.length,
        categories: Array.from(new Set(risks.map((r) => r.category))),
      },
    },
  };
}

/* ---------------------------------------------------------------
   Agent 4 — Medication Reconciler
   --------------------------------------------------------------- */

const ANTICOAG_KEYWORDS = ['warfarin', 'apixaban', 'rivaroxaban', 'dabigatran', 'edoxaban', 'heparin'];
const SULFONYLUREAS = ['glipizide', 'glyburide', 'glimepiride'];

export function runMedicationReconciler(ctx: AgentContext): {
  run: AgentRunOutput;
  rows: MedicationRow[];
  citations: CitationRef[];
  medsSection: BriefSection;
  flags: string[];
} {
  const startedAt = now();
  const citations: CitationRef[] = [];
  const flags: string[] = [];
  const active = ctx.medications.filter((m) => m.status === 'active');
  const rows: MedicationRow[] = active.map((m) => {
    const name = m.medicationCodeableConcept?.text ?? 'Unknown med';
    return {
      name,
      status: m.status ?? 'unknown',
      source: `MedicationRequest/${m.id}`,
      concern: '',
      concernLevel: 'none',
      resourceId: `MedicationRequest/${m.id}`,
    };
  });

  /* Anticoagulant overlap */
  const anticoags = rows.filter((r) => ANTICOAG_KEYWORDS.some((kw) => r.name.toLowerCase().includes(kw)));
  if (anticoags.length > 1) {
    for (const row of anticoags) {
      row.concern = 'Overlapping anticoagulants — reconciliation needed';
      row.concernLevel = 'critical';
    }
    flags.push('Overlapping anticoagulant therapy detected.');
    for (const row of anticoags) {
      const c = citation(
        ctx,
        row.source,
        'meds',
        'Overlapping anticoagulant detected',
        `${row.name} active concurrently with another anticoagulant.`,
        0.95
      );
      if (c) citations.push(c);
    }
  }

  /* Sulfonylurea + sulfa allergy */
  const hasSulfaAllergy = ctx.allergies.some((a) => /sulfa/i.test(a.code?.text ?? ''));
  if (hasSulfaAllergy) {
    for (const row of rows) {
      if (SULFONYLUREAS.some((s) => row.name.toLowerCase().includes(s))) {
        row.concern = 'Possible cross-reactivity with documented sulfa allergy';
        row.concernLevel = row.concernLevel === 'critical' ? 'critical' : 'moderate';
        flags.push(`${row.name} may interact with sulfa allergy — confirm tolerance.`);
        const c = citation(
          ctx,
          row.source,
          'meds',
          'Potential sulfa cross-reactivity',
          `${row.name} prescribed in a patient with documented sulfa allergy.`,
          0.8
        );
        if (c) citations.push(c);
      }
    }
  }

  /* Duplicate therapeutic class (e.g., two antihypertensives same family) */
  const statins = rows.filter((r) => /statin/i.test(r.name));
  if (statins.length > 1) {
    for (const r of statins) {
      r.concern = 'Possible duplicate statin therapy';
      r.concernLevel = r.concernLevel === 'critical' ? 'critical' : 'moderate';
    }
    flags.push('Multiple statins appear active — confirm intended therapy.');
  }

  const medsSection: BriefSection = {
    key: 'meds',
    title: 'Medication Reconciliation',
    bullets:
      rows.length === 0
        ? [{ text: 'No active medications documented.', severity: 'informational' }]
        : rows.slice(0, 10).map((r) => ({
            text: `${r.name}${r.concern ? ' — ' + r.concern : ''}`,
            severity:
              r.concernLevel === 'critical' ? 'critical' : r.concernLevel === 'moderate' ? 'moderate' : undefined,
            citations: [r.source],
          })),
  };

  return {
    rows,
    citations,
    medsSection,
    flags,
    run: {
      agentName: 'Medication Reconciler',
      status: flags.length ? 'warning' : 'complete',
      startedAt,
      completedAt: now(),
      output: {
        activeCount: rows.length,
        flaggedCount: rows.filter((r) => r.concernLevel !== 'none').length,
        flags,
      },
    },
  };
}

/* ---------------------------------------------------------------
   Agent 5 — Safety & Completeness
   --------------------------------------------------------------- */

export function runSafetyAgent(params: {
  ctx: AgentContext;
  risks: RiskItem[];
  medFlags: string[];
  sectionsSoFar: BriefSection[];
}): {
  run: AgentRunOutput;
  safetyStatus: 'safe' | 'review-needed' | 'escalate';
  confidence: number;
  checklist: Array<{ label: string; status: 'ok' | 'missing' | 'warning' }>;
  nextActionsSection: BriefSection;
  recommendedNextAction: string;
  escalationNote: string;
} {
  const { ctx, risks, medFlags } = params;
  const startedAt = now();

  const checklist: Array<{ label: string; status: 'ok' | 'missing' | 'warning' }> = [];
  checklist.push({
    label: 'Patient demographics available',
    status: ctx.demographic ? 'ok' : 'missing',
  });
  checklist.push({
    label: 'Active problem list present',
    status: ctx.conditions.length ? 'ok' : 'missing',
  });
  checklist.push({
    label: 'Medication list present',
    status: ctx.medications.length ? 'ok' : 'missing',
  });
  checklist.push({
    label: 'Recent vitals/labs within 90 days',
    status: ctx.observations.some(
      (o) => o.effectiveDateTime && Date.now() - new Date(o.effectiveDateTime).getTime() < 90 * 24 * 3600 * 1000
    )
      ? 'ok'
      : 'missing',
  });
  checklist.push({
    label: 'Encounter history available',
    status: ctx.encounters.length ? 'ok' : 'missing',
  });
  checklist.push({
    label: 'Allergy information documented',
    status: ctx.allergies.length ? 'ok' : 'warning',
  });

  const missing = checklist.filter((c) => c.status === 'missing').length;
  const criticalRisks = risks.filter((r) => r.severity === 'critical').length;

  let safetyStatus: 'safe' | 'review-needed' | 'escalate' = 'safe';
  if (criticalRisks >= 2 || medFlags.length >= 2) safetyStatus = 'escalate';
  else if (missing > 0 || criticalRisks === 1 || medFlags.length === 1) safetyStatus = 'review-needed';

  let confidence = 0.95;
  confidence -= missing * 0.12;
  confidence -= criticalRisks * 0.05;
  confidence -= medFlags.length * 0.04;
  confidence = Math.max(0.35, Math.min(0.98, confidence));

  const recommended = (() => {
    if (criticalRisks > 0) {
      return `Escalate for clinician review: ${risks.find((r) => r.severity === 'critical')?.suggestedAction ?? 'prioritize highest risk item.'}`;
    }
    if (medFlags.length) return `Resolve medication reconciliation: ${medFlags[0]}`;
    if (risks.length) return risks[0].suggestedAction;
    return 'Confirm plan and document visit in the EHR.';
  })();

  const nextActions: BriefSection = {
    key: 'next-actions',
    title: 'Recommended Next Actions',
    bullets: [],
  };
  nextActions.bullets.push({
    text: recommended,
    severity: criticalRisks ? 'critical' : medFlags.length ? 'moderate' : 'informational',
  });
  for (const r of risks.slice(0, 3)) {
    nextActions.bullets.push({
      text: `${r.title}: ${r.suggestedAction}`,
      severity: r.severity,
      citations: r.citations,
    });
  }
  if (nextActions.bullets.length === 1 && risks.length === 0) {
    nextActions.bullets.push({
      text: 'Confirm preventive screenings are current at next visit.',
      severity: 'informational',
    });
  }

  const escalationNote =
    safetyStatus === 'escalate'
      ? 'Escalation: multiple critical findings. Human clinician must review before acting on this brief.'
      : safetyStatus === 'review-needed'
        ? 'Review needed: at least one critical/moderate item or missing data element was detected.'
        : 'All routine safety checks passed.';

  return {
    safetyStatus,
    confidence,
    checklist,
    nextActionsSection: nextActions,
    recommendedNextAction: recommended,
    escalationNote,
    run: {
      agentName: 'Safety & Completeness',
      status: safetyStatus === 'escalate' ? 'warning' : 'complete',
      startedAt,
      completedAt: now(),
      output: {
        safetyStatus,
        confidence,
        missing,
        criticalRisks,
        medFlags: medFlags.length,
      },
    },
  };
}

/* ---------------------------------------------------------------
   Patient-friendly summary (stretch MVP)
   --------------------------------------------------------------- */

export function buildPatientFriendlySummary(
  ctx: AgentContext,
  risks: RiskItem[],
  recommended: string
): string {
  const greeting = `Hi ${ctx.patient.firstName}, here is a simple summary of what your care team noticed today.`;
  const points: string[] = [];
  if (risks.length) {
    points.push(`We want to keep an eye on: ${risks.slice(0, 3).map((r) => r.title.toLowerCase()).join(', ')}.`);
  } else {
    points.push('Your chart looks stable today with no urgent concerns.');
  }
  points.push(`What to do next: ${recommended.replace(/^Escalate for clinician review: /, '')}`);
  points.push('Call your clinic if you notice new symptoms, chest pain, shortness of breath, or anything that feels concerning.');
  return `${greeting}\n\n• ${points.join('\n• ')}`;
}

/* ---------------------------------------------------------------
   Full pipeline orchestration
   --------------------------------------------------------------- */

export interface OrchestrationResult {
  brief: Omit<BriefPayload, 'id' | 'createdAt'>;
}

export function orchestrate(ctx: AgentContext, opts: { includePatientFriendly?: boolean } = {}): OrchestrationResult {
  const reader = runContextReader(ctx);
  const summarizer = runClinicalSummarizer(ctx);
  const risk = runRiskDetector(ctx);
  const meds = runMedicationReconciler(ctx);
  const safety = runSafetyAgent({
    ctx,
    risks: risk.risks,
    medFlags: meds.flags,
    sectionsSoFar: [...summarizer.sections, risk.riskSection, meds.medsSection],
  });

  const sections: BriefSection[] = [
    ...summarizer.sections,
    meds.medsSection,
    risk.riskSection,
    safety.nextActionsSection,
    {
      key: 'safety',
      title: 'Safety & Escalation',
      bullets: [
        {
          text: safety.escalationNote,
          severity: safety.safetyStatus === 'escalate' ? 'critical' : safety.safetyStatus === 'review-needed' ? 'moderate' : 'informational',
        },
        ...safety.checklist.map((c) => ({
          text: `${c.label}: ${c.status === 'ok' ? 'documented' : c.status === 'warning' ? 'check' : 'missing'}`,
          severity: (c.status === 'missing' ? 'moderate' : c.status === 'warning' ? 'informational' : 'informational') as Severity,
        })),
      ],
    },
  ];

  const allCitations: CitationRef[] = [...summarizer.citations, ...risk.citations, ...meds.citations];

  const patientFriendly = opts.includePatientFriendly
    ? buildPatientFriendlySummary(ctx, risk.risks, safety.recommendedNextAction)
    : undefined;

  return {
    brief: {
      patientId: ctx.patient.id,
      mode: ctx.mode,
      status: safety.safetyStatus === 'escalate' ? 'review-needed' : 'complete',
      safetyStatus: safety.safetyStatus,
      confidence: safety.confidence,
      summary: summarizer.summary,
      recommendedNextAction: safety.recommendedNextAction,
      patientFriendlySummary: patientFriendly,
      sections,
      medications: meds.rows,
      risks: risk.risks,
      citations: allCitations,
      agentRuns: [reader, summarizer.run, risk.run, meds.run, safety.run],
      safetyChecklist: safety.checklist,
    },
  };
}
