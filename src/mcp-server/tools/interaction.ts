import type { ClickInput, TypeInput, WaitForInput } from '../types/tool-inputs.js';
import type { ClickResult, TypeResult, WaitForResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';
import { validateTargetSelection, getTargetLabel } from '../utils/targets.js';
import { waitForTarget } from '../discovery.js';
import { TIMEOUTS } from '../constants.js';

export async function handleClick(
  input: ClickInput,
): Promise<McpResponse<ClickResult>> {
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

  const validation = validateTargetSelection(input);
  if (!validation.valid) {
    return createErrorResponse(
      ErrorCodes.TL_INVALID_INPUT,
      validation.error,
      undefined,
      sessionId,
      startTime,
    );
  }

  const targetLabel = getTargetLabel(input);

  try {
    const page = sm.getPage();
    const timeout = input.timeout || TIMEOUTS.ELEMENT_WAIT;
    const locator = await waitForTarget(
      page,
      validation.type as 'a11yRef' | 'testId' | 'selector',
      validation.value,
      (ref) => sm.resolveA11yRef(ref),
      timeout,
    );

    const pageCountBefore = sm.getTrackedPages().length;

    if (input.force) {
      await locator.click({ force: true, timeout });
    } else {
      await locator.click({ timeout });
    }

    // Check if page was closed after click (e.g., confirmation popup)
    const pageCountAfter = sm.getTrackedPages().length;
    const pageClosedAfterClick = pageCountAfter < pageCountBefore;

    return createSuccessResponse<ClickResult>(
      {
        clicked: true,
        target: targetLabel,
        pageClosedAfterClick,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CLICK_FAILED,
      `Click failed on ${targetLabel}: ${extractErrorMessage(error)}`,
      { target: targetLabel },
      sessionId,
      startTime,
    );
  }
}

export async function handleType(
  input: TypeInput,
): Promise<McpResponse<TypeResult>> {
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

  const validation = validateTargetSelection(input);
  if (!validation.valid) {
    return createErrorResponse(
      ErrorCodes.TL_INVALID_INPUT,
      validation.error,
      undefined,
      sessionId,
      startTime,
    );
  }

  const targetLabel = getTargetLabel(input);

  try {
    const page = sm.getPage();
    const timeout = input.timeout || TIMEOUTS.ELEMENT_WAIT;
    const locator = await waitForTarget(
      page,
      validation.type as 'a11yRef' | 'testId' | 'selector',
      validation.value,
      (ref) => sm.resolveA11yRef(ref),
      timeout,
    );

    // Clear existing text if requested (default: true)
    if (input.clear !== false) {
      await locator.fill('');
    }

    await locator.fill(input.text);

    return createSuccessResponse<TypeResult>(
      {
        typed: true,
        target: targetLabel,
        textLength: input.text.length,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_TYPE_FAILED,
      `Type failed on ${targetLabel}: ${extractErrorMessage(error)}`,
      { target: targetLabel },
      sessionId,
      startTime,
    );
  }
}

export async function handleWaitFor(
  input: WaitForInput,
): Promise<McpResponse<WaitForResult>> {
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

  const validation = validateTargetSelection(input);
  if (!validation.valid) {
    return createErrorResponse(
      ErrorCodes.TL_INVALID_INPUT,
      validation.error,
      undefined,
      sessionId,
      startTime,
    );
  }

  const targetLabel = getTargetLabel(input);
  const state = (input.state || 'visible') as 'visible' | 'hidden' | 'attached' | 'detached';

  try {
    const page = sm.getPage();
    const timeout = input.timeout || TIMEOUTS.ELEMENT_WAIT;

    let selector: string;
    if (validation.type === 'a11yRef') {
      const resolved = sm.resolveA11yRef(validation.value);
      if (!resolved) {
        return createErrorResponse(
          ErrorCodes.TL_TARGET_NOT_FOUND,
          `Cannot resolve accessibility ref "${validation.value}".`,
          undefined,
          sessionId,
          startTime,
        );
      }
      selector = resolved;
    } else if (validation.type === 'testId') {
      selector = `[data-testid="${validation.value}"]`;
    } else {
      selector = validation.value;
    }

    await page.locator(selector).first().waitFor({ state, timeout });

    return createSuccessResponse<WaitForResult>(
      {
        found: true,
        target: targetLabel,
        state,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_WAIT_TIMEOUT,
      `Wait timeout for ${targetLabel} (state: ${state}): ${extractErrorMessage(error)}`,
      { target: targetLabel, state },
      sessionId,
      startTime,
    );
  }
}
