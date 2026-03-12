import type { RunStepsInput } from '../types/tool-inputs.js';
import type { RunStepsResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager, hasSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { LIMITS, TOOL_PREFIX } from '../constants.js';

/** Tool handler function type */
export type ToolHandler = (
  input: Record<string, unknown>,
) => Promise<McpResponse<unknown>>;

/** Tool registry for batch execution */
let _toolRegistry: Map<string, ToolHandler> = new Map();

export function setToolRegistry(registry: Map<string, ToolHandler>): void {
  _toolRegistry = registry;
}

export function getToolRegistry(): Map<string, ToolHandler> {
  return _toolRegistry;
}

export async function handleRunSteps(
  input: RunStepsInput,
): Promise<McpResponse<RunStepsResult>> {
  const startTime = Date.now();
  const sessionId = hasSessionManager()
    ? getSessionManager().getSessionId()
    : undefined;

  if (input.steps.length > LIMITS.MAX_BATCH_STEPS) {
    return createErrorResponse(
      ErrorCodes.TL_INVALID_INPUT,
      `Too many steps. Maximum is ${LIMITS.MAX_BATCH_STEPS}.`,
      { received: input.steps.length, max: LIMITS.MAX_BATCH_STEPS },
      sessionId,
      startTime,
    );
  }

  const stopOnError = input.stopOnError !== false;
  const results: RunStepsResult['results'] = [];

  for (let i = 0; i < input.steps.length; i++) {
    const step = input.steps[i];
    const toolName = step.tool.startsWith(`${TOOL_PREFIX}_`)
      ? step.tool
      : `${TOOL_PREFIX}_${step.tool}`;

    const handler = _toolRegistry.get(toolName) || _toolRegistry.get(step.tool);

    if (!handler) {
      results.push({
        step: i + 1,
        tool: step.tool,
        ok: false,
        error: `Unknown tool: ${step.tool}`,
      });

      if (stopOnError) {
        return createSuccessResponse<RunStepsResult>(
          {
            completed: i,
            total: input.steps.length,
            results,
            stoppedAtStep: i + 1,
          },
          sessionId,
          startTime,
        );
      }
      continue;
    }

    try {
      const response = await handler(step.input);
      results.push({
        step: i + 1,
        tool: step.tool,
        ok: response.ok,
        result: response.ok ? response.result : undefined,
        error: response.ok ? undefined : response.error.message,
      });

      if (!response.ok && stopOnError) {
        return createSuccessResponse<RunStepsResult>(
          {
            completed: i,
            total: input.steps.length,
            results,
            stoppedAtStep: i + 1,
          },
          sessionId,
          startTime,
        );
      }
    } catch (error) {
      results.push({
        step: i + 1,
        tool: step.tool,
        ok: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      if (stopOnError) {
        return createSuccessResponse<RunStepsResult>(
          {
            completed: i,
            total: input.steps.length,
            results,
            stoppedAtStep: i + 1,
          },
          sessionId,
          startTime,
        );
      }
    }
  }

  return createSuccessResponse<RunStepsResult>(
    {
      completed: input.steps.length,
      total: input.steps.length,
      results,
    },
    sessionId,
    startTime,
  );
}
