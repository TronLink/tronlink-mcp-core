import type { LaunchInput } from '../types/tool-inputs.js';
import type { LaunchResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleLaunch(
  input: LaunchInput,
): Promise<McpResponse<LaunchResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();

  if (sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_SESSION_ALREADY_RUNNING,
      'A browser session is already running. Call tl_cleanup first.',
      { sessionId: sm.getSessionId() },
      sm.getSessionId(),
      startTime,
    );
  }

  try {
    const result = await sm.launch({
      fixture: input.fixture,
      fixtureData: input.fixtureData,
      startChain: input.startChain,
      headless: input.headless,
      extensionPath: input.extensionPath,
    });

    return createSuccessResponse<LaunchResult>(
      {
        sessionId: result.sessionId,
        extensionId: result.extensionId,
        extensionUrl: result.extensionUrl,
        chainRunning: result.chainRunning,
        fixture: input.fixture,
      },
      result.sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_LAUNCH_FAILED,
      `Failed to launch browser: ${extractErrorMessage(error)}`,
      undefined,
      undefined,
      startTime,
    );
  }
}
