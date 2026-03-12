import type { ScreenshotInput } from '../types/tool-inputs.js';
import type { ScreenshotToolResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleScreenshot(
  input: ScreenshotInput,
): Promise<McpResponse<ScreenshotToolResult>> {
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
    const result = await sm.screenshot({
      target: input.target || 'active',
      fullPage: input.fullPage,
    });

    return createSuccessResponse<ScreenshotToolResult>(
      {
        path: result.path,
        width: result.width,
        height: result.height,
        base64: result.base64,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_SCREENSHOT_FAILED,
      `Screenshot failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
