import type { GetStateResult } from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';
import { detectScreenFromUrl } from './helpers.js';

export async function handleGetState(): Promise<McpResponse<GetStateResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session. Call tl_launch first.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    // Try state snapshot capability first
    const snapshotCap = sm.getStateSnapshotCapability?.();
    if (snapshotCap) {
      const page = sm.getPage();
      const snapshot = await snapshotCap.getState(page);
      return createSuccessResponse<GetStateResult>(
        {
          currentScreen: snapshot.currentScreen,
          currentUrl: snapshot.currentUrl,
          isUnlocked: snapshot.isUnlocked,
          accountAddress: snapshot.accountAddress,
          accountName: snapshot.accountName,
          networkName: snapshot.networkName,
          chainId: snapshot.chainId,
          balanceTrx: snapshot.balanceTrx,
          balanceBandwidth: snapshot.balanceBandwidth,
          balanceEnergy: snapshot.balanceEnergy,
        },
        sessionId,
        startTime,
      );
    }

    // Fallback: basic state from extension
    const state = await sm.getExtensionState();
    const page = sm.getPage();

    return createSuccessResponse<GetStateResult>(
      {
        currentScreen: state.currentScreen || detectScreenFromUrl(page.url()),
        currentUrl: page.url(),
        isUnlocked: state.isUnlocked,
        accountAddress: state.accountAddress,
        accountName: state.accountName,
        networkName: state.networkName,
        chainId: state.chainId,
        balanceTrx: state.balanceTrx,
        balanceBandwidth: state.balanceBandwidth,
        balanceEnergy: state.balanceEnergy,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to get state: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
