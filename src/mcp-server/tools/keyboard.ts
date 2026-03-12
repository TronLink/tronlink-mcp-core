import type { KeyboardInput } from '../types/tool-inputs.js';
import type { KeyboardResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleKeyboard(
  input: KeyboardInput,
): Promise<McpResponse<KeyboardResult>> {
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

  if (!input.key && !input.text) {
    return createErrorResponse(
      ErrorCodes.TL_INVALID_INPUT,
      'Either "key" or "text" must be provided.',
      undefined,
      sessionId,
      startTime,
    );
  }

  try {
    const page = sm.getPage();
    const delay = input.delay ?? 0;

    if (input.key) {
      await page.keyboard.press(input.key, { delay });
      return createSuccessResponse<KeyboardResult>(
        {
          executed: true,
          key: input.key,
        },
        sessionId,
        startTime,
      );
    }

    if (input.text) {
      await page.keyboard.type(input.text, { delay });
      return createSuccessResponse<KeyboardResult>(
        {
          executed: true,
          textLength: input.text.length,
        },
        sessionId,
        startTime,
      );
    }

    // Should not reach here
    return createErrorResponse(
      ErrorCodes.TL_INVALID_INPUT,
      'Either "key" or "text" must be provided.',
      undefined,
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_KEYBOARD_FAILED,
      `Keyboard action failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
