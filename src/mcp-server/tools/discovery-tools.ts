import type { DescribeScreenInput } from '../types/tool-inputs.js';
import type {
  A11ySnapshotResult,
  DescribeScreenResult,
  ListTestIdsResult,
} from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';
import { collectTestIds, collectTrimmedA11ySnapshot } from '../discovery.js';
import { handleGetState } from './state.js';
import { handleScreenshot } from './screenshot.js';

export async function handleListTestIds(): Promise<
  McpResponse<ListTestIdsResult>
> {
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
    const testIds = await collectTestIds(page);

    return createSuccessResponse<ListTestIdsResult>(
      {
        testIds,
        count: testIds.length,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to list testIds: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleAccessibilitySnapshot(): Promise<
  McpResponse<A11ySnapshotResult>
> {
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
    const { tree, refMap } = await collectTrimmedA11ySnapshot(page);

    // Store the ref map in session manager for later resolution
    sm.setRefMap(refMap);

    return createSuccessResponse<A11ySnapshotResult>(
      {
        tree,
        refCount: refMap.size,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to get a11y snapshot: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleDescribeScreen(
  input: DescribeScreenInput,
): Promise<McpResponse<DescribeScreenResult>> {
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
    // Get state
    const stateResponse = await handleGetState();
    if (!stateResponse.ok) {
      return createErrorResponse(
        ErrorCodes.TL_INTERNAL_ERROR,
        'Failed to get state for screen description.',
        undefined,
        sessionId,
        startTime,
      );
    }

    const result: DescribeScreenResult = {
      state: stateResponse.result,
    };

    // Include test IDs
    if (input.includeTestIds !== false) {
      const page = sm.getPage();
      result.testIds = await collectTestIds(page);
    }

    // Include a11y tree
    if (input.includeA11y !== false) {
      const page = sm.getPage();
      const { tree, refMap } = await collectTrimmedA11ySnapshot(page);
      sm.setRefMap(refMap);
      result.a11yTree = tree;
    }

    // Include screenshot
    if (input.includeScreenshot) {
      const screenshotResponse = await handleScreenshot({});
      if (screenshotResponse.ok) {
        result.screenshot = screenshotResponse.result;
      }
    }

    return createSuccessResponse<DescribeScreenResult>(
      result,
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to describe screen: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
