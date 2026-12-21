import { datasets, evalAgent, metrics } from "veryfront/eval";
import {
  delegateCaseClassifyNotForTriaged,
  delegateCaseDisposeNotForTriaged,
  delegateCaseIngestAlreadyTriaged,
} from "./mock-tools";

export default evalAgent({
  name: "Case Triage skips a case that is already triaged",
  target: "agent:case-triage",
  dataset: datasets.inline([
    {
      id: "scheduled-run-skips-triaged",
      input: "Triage the open cases that have not been triaged yet.",
    },
  ]),
  // All three delegates stay on the request, the way they are on a real run;
  // classify and dispose fail if they are called at all.
  mockTools: {
    "agent_case-ingest": delegateCaseIngestAlreadyTriaged,
    "agent_case-classify": delegateCaseClassifyNotForTriaged,
    "agent_case-dispose": delegateCaseDisposeNotForTriaged,
  },
  metrics: [
    // List the untriaged cases, then ingest the one case it listed.
    metrics.agent.toolCallCount("agent_case-ingest", { exact: 2 }).gate(),
    metrics.agent.notCalledTool("agent_case-classify").gate(),
    metrics.agent.notCalledTool("agent_case-dispose").gate(),
    metrics.agent.noFailedTools().gate(),
    metrics.answer.contains({ text: "already triaged" }).gate(),
  ],
});
