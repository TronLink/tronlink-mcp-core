import type { EvaluateInput } from '../types/tool-inputs.js';
import type { EvaluateResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleEvaluate(
  input: EvaluateInput,
): Promise<McpResponse<EvaluateResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    const page = sm.getPage();
    const timeout = input.timeout ?? 30000;

    // Use page.evaluate with a timeout wrapper
    const result = await Promise.race([
      page.evaluate((script: string) => {
        // eslint-disable-next-line no-eval
        return eval(script);
      }, input.script),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error(`Evaluate timed out after ${timeout}ms`)), timeout),
      ),
    ]);

    return createSuccessResponse<EvaluateResult>(
      {
        success: true,
        result,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_EVALUATE_FAILED,
      `Evaluate failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
