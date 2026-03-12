import type { ClipboardInput } from '../types/tool-inputs.js';
import type { ClipboardResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleClipboard(
  input: ClipboardInput,
): Promise<McpResponse<ClipboardResult>> {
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

    if (input.operation === 'write') {
      if (!input.text) {
        return createErrorResponse(
          ErrorCodes.TL_INVALID_INPUT,
          'Text is required for clipboard write operation.',
          undefined,
          sessionId,
          startTime,
        );
      }

      await page.evaluate((text: string) => {
        return navigator.clipboard.writeText(text);
      }, input.text);

      return createSuccessResponse<ClipboardResult>(
        {
          operation: 'write',
          success: true,
        },
        sessionId,
        startTime,
      );
    }

    // Read operation
    const text = await page.evaluate(() => {
      return navigator.clipboard.readText();
    });

    return createSuccessResponse<ClipboardResult>(
      {
        operation: 'read',
        text,
        success: true,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CLIPBOARD_FAILED,
      `Clipboard ${input.operation} failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
