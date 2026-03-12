import type { SetContextInput } from '../types/tool-inputs.js';
import type { ContextResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleSetContext(
  input: SetContextInput,
): Promise<McpResponse<ContextResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  const info = sm.getContextInfo();
  if (!info.canSwitchContext) {
    return createErrorResponse(
      ErrorCodes.TL_CONTEXT_SWITCH_BLOCKED,
      'Cannot switch context while a session is active. Call tl_cleanup first.',
      { currentContext: info.currentContext, hasSession: info.hasSession },
      sessionId,
      startTime,
    );
  }

  try {
    sm.setContext(input.context, input.options);
    const newInfo = sm.getContextInfo();

    return createSuccessResponse<ContextResult>(
      {
        context: newInfo.currentContext,
        hasSession: newInfo.hasSession,
        sessionId: newInfo.sessionId,
        capabilities: newInfo.capabilities,
        canSwitchContext: newInfo.canSwitchContext,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to set context: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleGetContext(): Promise<McpResponse<ContextResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  const info = sm.getContextInfo();

  return createSuccessResponse<ContextResult>(
    {
      context: info.currentContext,
      hasSession: info.hasSession,
      sessionId: info.sessionId,
      capabilities: info.capabilities,
      canSwitchContext: info.canSwitchContext,
    },
    sessionId,
    startTime,
  );
}
