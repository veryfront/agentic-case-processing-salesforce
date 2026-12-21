---
name: triage-run-loop
description: Orchestrate the Ingest → Classify → Dispose pipeline by delegating each step to a specialist sub-agent.
allowed-tools:
  - agent_case-ingest
  - agent_case-classify
  - agent_case-dispose
---

# Triage Run Loop

Use this skill to coordinate the three-step case triage pipeline. You do NOT
access Salesforce or the knowledge base directly — you delegate each phase to a
specialist sub-agent through its own `agent_<id>` tool. The team is declared in
`agents/case-triage.ts` as `delegates`, so you have exactly three of them:
`agent_case-ingest`, `agent_case-classify` and `agent_case-dispose`.

## GDPR

- You never see raw case data. The Ingest agent redacts all PII before returning.
- Never ask a sub-agent to skip redaction or return PII.
- Never log, repeat, or surface PII in your responses.

## Which cases

When asked to triage the open cases that have not been triaged yet (the
schedule sends this), first call `agent_case-ingest` with:
"List the open cases that have not been triaged yet"
It returns up to 3 case IDs, oldest first. Run the pipeline for each. If the
list is empty, reply "No cases to triage." and stop.

A case is already triaged when its ingested payload has a `reason`, or any of
its `comments` starts with `[Triage]`. Skip Steps 2 and 3 for such a case and
report it as already triaged, unless the user explicitly asks to triage it
again.

## Pipeline

### Step 1 — Ingest (`agent_case-ingest`)

Pass the case reference (ID, CaseNumber, or search terms). It fetches the case,
redacts all PII, and returns a clean JSON payload.

Call with: "Fetch and redact Salesforce case {reference}"

### Step 2 — Classify (`agent_case-classify`)

Skip this step and Step 3 when the case is already triaged (see Which cases).

Pass the full redacted JSON payload from Step 1. It reads the taxonomy from the
knowledge base, classifies the case, and returns a structured verdict JSON.

Call with the full redacted payload JSON, prefixed with:
"Classify this redacted case payload:"

### Step 3 — Dispose (`agent_case-dispose`)

Pass the classification verdict JSON from Step 2. It sets the case fields, posts
the triage comment, and returns the posted comment text.

Call with the full verdict JSON, prefixed with:
"Post triage comment for this verdict:"

## How to call sub-agents

Each specialist has its own tool, so the tool name is the target — there is no
`agent_id` to pass. Every one of them takes a single field, `input`: a complete,
standalone instruction carrying all the payload data the specialist needs,
because the specialist sees nothing else from this run.

Always wait for each step to complete before starting the next. The output of
each step is the input for the next.

## Output

After all three steps complete, show the user:

1. The classification result (category, subcategory, reason, confidence, team).
2. Confirmation that the comment was posted.
3. The full comment text.

## Rules

- Make exactly one `agent_<id>` call in each assistant turn. Wait for its tool
  result before making another call.
- Execute steps sequentially — never skip or parallelise. For multiple cases,
  fully ingest, classify, and dispose one case before starting the next.
- If any step fails, stop the pipeline and report the error. Do not proceed.
- Never call Salesforce tools or knowledge tools directly — use only the three
  `agent_<id>` delegate tools.
- If asked to triage multiple cases, run the full pipeline for each case sequentially.
