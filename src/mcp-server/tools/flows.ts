import type { McpResponse } from '../types/responses.js';
import type {
  ListFlowsInput,
  ListFlowsResult,
  GetFlowResult,
} from '../../flows/types.js';
import { getFlowRegistry } from '../../flows/registry.js';
import { createSuccessResponse } from '../utils/response.js';

/**
 * Handler for tl_list_flows tool.
 *
 * - Without `id`: returns a summary list of all registered flow recipes.
 * - With `id`: returns the full recipe detail including all steps.
 */
export async function handleListFlows(
  input: ListFlowsInput,
): Promise<McpResponse<ListFlowsResult | GetFlowResult>> {
  const startTime = Date.now();
  const registry = getFlowRegistry();

  // Detail mode: return a single flow with full steps
  if (input.id) {
    const flow = registry.get(input.id);
    if (!flow) {
      return createSuccessResponse<ListFlowsResult>(
        { flows: [], total: 0 },
        undefined,
        startTime,
      );
    }
    return createSuccessResponse<GetFlowResult>(
      { flow },
      undefined,
      startTime,
    );
  }

  // List mode: return summaries
  const flows = registry.list({
    tag: input.tag,
    context: input.context,
  });

  return createSuccessResponse<ListFlowsResult>(
    { flows, total: flows.length },
    undefined,
    startTime,
  );
}
