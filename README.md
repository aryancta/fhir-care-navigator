# FHIR Care Navigator

> **Multi-agent FHIR care briefs that turn chart chaos into clinician-ready action.**

FHIR Care Navigator takes a patient context, reads synthetic FHIR resources, and orchestrates a
chain of specialized agents to produce a concise, structured, **source-cited** care brief. It's
designed to feel like a real clinical workflow tool — polished dashboard, animated agent pipeline,
exportable brief, and explicit safety/escalation guardrails.

This repository is a complete, self-contained hackathon project. It boots with zero external
services or API keys, runs in a single Docker container, and ships with 5 synthetic patients
and 3 demo scenarios designed for a compelling judging walkthrough.

---

## Screenshots

> _Placeholders — populate after the first run (e.g. via `/screenshots`)._

| Landing | Dashboard | Brief | Patient chart |
| --- | --- | --- | --- |
| `screenshots/landing.png` | `screenshots/dashboard.png` | `screenshots/brief.png` | `screenshots/chart.png` |

---

## What's inside

| Area | Details |
| --- | --- |
| **UI** | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Lucide icons. |
| **State / data** | Prisma + SQLite for patients, FHIR resources, briefs, citations, scenarios, agent runs. |
| **Agents** | 5-step A2A chain implemented in `src/lib/agent-orchestrator.ts` with typed, structured JSON outputs. |
| **Safety** | Dedicated safety agent scores confidence, inspects completeness, and marks `safe` / `review-needed` / `escalate`. |
| **Traceability** | Every major brief claim is linked to the FHIR resource it came from — inspectable in a drawer and in the export. |
| **Export** | Copy-to-clipboard, JSON export, print-friendly layout, raw export endpoint. |

---

## The agent chain

```
Context Reader  →  Clinical Summarizer  →  Risk & Gap Detector  →  Medication Reconciler  →  Safety & Completeness
```

Each agent has one narrow job and produces a typed intermediate JSON that the next agent consumes.
The final deliverable is a structured `BriefPayload` with sections, citations, risks, medications,
and a safety verdict.

---

## Running locally

### Option A — Docker (recommended)

```bash
docker build -t fhir-care-navigator .
docker run -p 3000:3000 fhir-care-navigator
```

Then open [http://localhost:3000](http://localhost:3000).

> The container builds the app, runs `prisma db push`, seeds the synthetic patients, and serves
> the Next.js standalone output. No external services are required.

### Option B — Docker Compose

```bash
docker compose up --build
```

### Option C — Local Node.js

Requires Node.js 20+.

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run build
npm start
```

Dev mode:

```bash
npm run dev
```

---

## Demo walkthrough

1. **Landing page** — read the value prop, see the agent chain illustration, and choose a
   synthetic patient. Good starting point: **Eleanor Park** (uncontrolled diabetic) for a clean
   "review-needed" story, or **Robert Ngo** for a medication-conflict story.
2. **Dashboard** — click **Generate care brief**. Watch the 5-agent pipeline animate, then the
   final brief, medications, and risk panel populate. The safety banner updates based on what the
   agents found.
3. **Citations** — click any `Condition/123` chip in the brief or a risk card to open the source
   drawer and inspect the raw FHIR JSON.
4. **Patient chart** (`/patients/[id]`) — switch between Overview, Resources, Timeline, and Raw
   FHIR tabs to show the underlying data.
5. **Brief page** (`/brief/[id]`) — share a specific brief with print-friendly layout and export
   options.
6. **Admin / demo controls** (`/admin/mock-data`) — switch between Routine Care, Medication
   Conflict, and Sparse Data scenarios to tell different product stories.

---

## Project structure

```
src/
  app/
    page.tsx                      Landing + patient picker
    dashboard/                    Dashboard workspace (multi-agent pipeline)
    patients/[id]/                Patient chart with tabs
    brief/[id]/                   Standalone brief view
    admin/mock-data/              Demo scenario controls
    api/                          REST endpoints (patients, briefs, scenarios, health)
  components/
    landing/                      Hero, feature grid, patient picker
    dashboard/                    Pipeline, care brief, risk panel, medication table, drawer, banner
    patient/                      Tabs, FHIR resource cards, timeline, JSON viewer
    admin/                        Scenario controls
    ui/                           shadcn/ui primitives
  lib/
    agent-context.ts              FHIR-aware working context object
    agent-orchestrator.ts         The 5 agents and `orchestrate()`
    brief-builder.ts              Persist brief + agent runs + citations
    fhir.ts                       Normalization, timeline, summaries
    mock-data.ts                  5 synthetic patients + 3 scenarios
    safety.ts, citations.ts, export.ts, utils.ts, constants.ts
  types/                          FHIR, brief, scenario types
prisma/
  schema.prisma                   Patient, FHIRResource, Brief, BriefCitation, Scenario, AgentRun
  seed.ts                         Seeds synthetic data
```

---

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Healthcheck |
| `GET` | `/api/patients` | List synthetic patients |
| `GET` | `/api/patients/:id` | Patient detail with normalized bundle + timeline |
| `POST` | `/api/briefs/generate` | Run multi-agent pipeline, persist, return brief |
| `GET` | `/api/briefs/:id` | Retrieve a brief |
| `GET` | `/api/briefs/:id/export` | Exportable JSON payload |
| `GET` | `/api/scenarios` | List demo scenarios |
| `POST` | `/api/scenarios/apply` | Activate a scenario |

---

## Safety stance

This is a **hackathon demo** that uses fictional synthetic patients. Nothing in this app should be
used for real clinical decisions. The safety agent is deliberately conservative: when critical
data is missing or confidence drops, the brief is marked `review-needed` or `escalate` and never
claims certainty it doesn't have.

---

## Credits

Built by **Aryan Choudhary** ([aryancta@gmail.com](mailto:aryancta@gmail.com)) as a hackathon demo
of FHIR-aware A2A orchestration with safety and source traceability.
