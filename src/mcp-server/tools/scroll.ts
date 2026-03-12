import type { ScrollInput } from '../types/tool-inputs.js';
import type { ScrollResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';
import { validateTargetSelection, getTargetLabel } from '../utils/targets.js';
import { waitForTarget } from '../discovery.js';
import { TIMEOUTS } from '../constants.js';

export async function handleScroll(
  input: ScrollInput,
): Promise<McpResponse<ScrollResult>> {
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
    const direction = input.direction || 'down';
    const amount = input.amount ?? 500;
    const hasTarget = input.a11yRef || input.testId || input.selector;

    if (hasTarget) {
      // Scroll a specific element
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

      const timeout = input.timeout || TIMEOUTS.ELEMENT_WAIT;
      const locator = await waitForTarget(
        page,
        validation.type as 'a11yRef' | 'testId' | 'selector',
        validation.value,
        (ref) => sm.resolveA11yRef(ref),
        timeout,
      );

      // Scroll the element's scrollable container
      await locator.evaluate(
        (el, opts) => {
          const { direction: dir, amount: amt } = opts;
          // Find the nearest scrollable ancestor or the element itself
          let scrollable: Element | null = el;
          while (scrollable && scrollable !== document.documentElement) {
            const style = window.getComputedStyle(scrollable);
            const isScrollable =
              (style.overflow === 'auto' ||
                style.overflow === 'scroll' ||
                style.overflowY === 'auto' ||
                style.overflowY === 'scroll') &&
              scrollable.scrollHeight > scrollable.clientHeight;
            if (isScrollable) break;
            scrollable = scrollable.parentElement;
          }
          if (!scrollable) scrollable = document.documentElement;

          switch (dir) {
            case 'up':
              scrollable.scrollBy(0, -amt);
              break;
            case 'down':
              scrollable.scrollBy(0, amt);
              break;
            case 'left':
              scrollable.scrollBy(-amt, 0);
              break;
            case 'right':
              scrollable.scrollBy(amt, 0);
              break;
          }
        },
        { direction, amount },
      );

      return createSuccessResponse<ScrollResult>(
        {
          scrolled: true,
          target: getTargetLabel(input),
          direction,
          amount,
        },
        sessionId,
        startTime,
      );
    }

    // Scroll the page using mouse wheel
    let deltaX = 0;
    let deltaY = 0;
    switch (direction) {
      case 'up':
        deltaY = -amount;
        break;
      case 'down':
        deltaY = amount;
        break;
      case 'left':
        deltaX = -amount;
        break;
      case 'right':
        deltaX = amount;
        break;
    }

    await page.mouse.wheel(deltaX, deltaY);

    return createSuccessResponse<ScrollResult>(
      {
        scrolled: true,
        direction,
        amount,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_SCROLL_FAILED,
      `Scroll failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
