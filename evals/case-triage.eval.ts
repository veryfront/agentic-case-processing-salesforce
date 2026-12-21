import { datasets, evalAgent, metrics } from "veryfront/eval";
import { delegateCaseClassify, delegateCaseDispose, delegateCaseIngest } from "./mock-tools";

export default evalAgent({
  name: "Case Triage runs all three agents",
  target: "agent:case-triage",
  dataset: datasets.inline([
    {
      id: "triage-case",
      input: "Triage Salesforce case 500000000000001.",
    },
  ]),
  mockTools: {
    "agent_case-ingest": delegateCaseIngest,
    "agent_case-classify": delegateCaseClassify,
    "agent_case-dispose": delegateCaseDispose,
  },
  metrics: [
    // One call per declared delegate. With `delegates` on case-triage the step
    // is the tool name, so the pipeline is readable from the trace instead of
    // from an `agent_id` argument inside three identical `invoke_agent` calls.
    metrics.agent.toolCallCount("agent_case-ingest", { exact: 1 }).gate(),
    metrics.agent.toolCallCount("agent_case-classify", { exact: 1 }).gate(),
    metrics.agent.toolCallCount("agent_case-dispose", { exact: 1 }).gate(),
    metrics.agent.notCalledTool("invoke_agent").gate(),
    metrics.agent.noFailedTools().gate(),
    metrics.answer.contains({ text: "Breakdown" }).gate(),
    metrics.answer.contains({ text: "comment" }).gate(),
  ],
});
