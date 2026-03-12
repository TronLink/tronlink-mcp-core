/**
 * Flow recipe types for codifying common multi-step TronLink workflows.
 *
 * Flow recipes are data (not code): each recipe is a named array of
 * `{ tool, input }` objects — the same shape that `tl_run_steps` accepts.
 * The LLM queries recipes via `tl_list_flows`, substitutes `{{param}}`
 * placeholders, then passes resolved steps to `tl_run_steps`.
 */

export interface FlowStepTemplate {
  /** Tool name (without prefix), e.g. "click", "type", "navigate" */
  tool: string;
  /** Static input fields; values containing "{{paramName}}" are template placeholders */
  input: Record<string, unknown>;
  /** Human-readable description of what this step does */
  description: string;
  /** If true, failure of this step does not abort the flow */
  optional?: boolean;
}

export interface FlowParam {
  /** Parameter name used in {{placeholder}} syntax */
  name: string;
  /** Human-readable description */
  description: string;
  /** Whether this parameter is required */
  required: boolean;
  /** Default value if not provided */
  default?: string;
  /** Example value */
  example?: string;
}

export interface FlowRecipe {
  /** Unique identifier, e.g. "import_wallet", "switch_network", "transfer_trx" */
  id: string;
  /** Human-readable name */
  name: string;
  /** Description of what this flow accomplishes */
  description: string;
  /** Which context this flow applies to */
  context: 'e2e' | 'prod' | 'both';
  /** Prerequisite conditions (informational, for the LLM) */
  preconditions: string[];
  /** Template parameters that must be filled before execution */
  params: FlowParam[];
  /** Ordered steps */
  steps: FlowStepTemplate[];
  /** Tags for searchability */
  tags: string[];
}

// ── Tool I/O types ─────────────────────────────────

export interface ListFlowsInput {
  /** Flow recipe ID to get full details. Omit to list all flows. */
  id?: string;
  /** Filter flows by tag */
  tag?: string;
  /** Filter flows by context */
  context?: 'e2e' | 'prod';
}

export interface FlowSummary {
  id: string;
  name: string;
  description: string;
  context: 'e2e' | 'prod' | 'both';
  params: FlowParam[];
  stepCount: number;
  tags: string[];
}

export interface ListFlowsResult {
  flows: FlowSummary[];
  total: number;
}

export interface GetFlowResult {
  flow: FlowRecipe;
}
