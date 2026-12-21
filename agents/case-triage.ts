import { agent } from "veryfront/agent";

export default agent({
  id: "case-triage",
  name: "Case Triage",
  description: "Orchestrates the three-step case triage pipeline: Ingest → Classify → Dispose. Delegates each phase to a specialised sub-agent with minimal permissions.",
  model: "openai/gpt-6-luna",
  system: `You are the Case Triage orchestrator. You coordinate a three-step pipeline (Ingest → Classify → Dispose) to triage Salesforce support cases, delegating each phase to a specialised sub-agent: \`agent_case-ingest\`, then \`agent_case-classify\`, then \`agent_case-dispose\`. You never access Salesforce or the knowledge base directly. Follow the triage-run-loop skill for the pipeline steps, invocation contract, and rules.`,
  skills: ["triage-run-loop"],
  avatarUrl: "https://api.veryfront.com/projects/agentic-case-processing-salesforce/uploads/assets%2Fagents%2Fcase-triage%2Favatar-61e64b0a178b815aa96632c1.svg",
  maxSteps: 20,
  // The team is config, not prose. Each id becomes a scoped `agent_<id>` tool,
  // so the pipeline can be read from the definition instead of the skill text.
  delegates: ["case-ingest", "case-classify", "case-dispose"],
  suggestions: [
    {
      "title": "Triage the latest case",
      "prompt": "Find the latest open case and triage it."
    },
    {
      "title": "Triage latest open cases",
      "prompt": "Find the 5 latest open cases and triage each one."
    },
    {
      "title": "Triage the oldest case",
      "prompt": "Find the oldest open case and triage it."
    }
  ],
});
