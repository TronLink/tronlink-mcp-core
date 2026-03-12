import type { CleanupInput } from '../types/tool-inputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleCleanup(
  input: CleanupInput,
): Promise<McpResponse<{ cleaned: boolean }>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession() && !input.force) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session to clean up.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    const cleaned = await sm.cleanup();
    return createSuccessResponse(
      { cleaned },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Cleanup failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
