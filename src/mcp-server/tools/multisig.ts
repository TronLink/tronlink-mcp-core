import type {
  MultiSigQueryAuthInput,
  MultiSigSubmitTxInput,
  MultiSigListTxInput,
  MultiSigConnectWsInput,
} from '../types/tool-inputs.js';
import type {
  MultiSigQueryAuthResult,
  MultiSigSubmitTxResult,
  MultiSigListTxResult,
  MultiSigConnectWsResult,
  MultiSigDisconnectWsResult,
} from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

function getMultiSig() {
  const sm = getSessionManager();
  const cap = sm.getMultiSigCapability?.();
  return cap;
}

export async function handleMultiSigQueryAuth(
  input: MultiSigQueryAuthInput,
): Promise<McpResponse<MultiSigQueryAuthResult>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getMultiSig();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        'MultiSig capability not available. Configure multisig credentials (BASE_URL, SECRET_ID, SECRET_KEY, CHANNEL).',
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.queryAuth(input.address);

    return createSuccessResponse<MultiSigQueryAuthResult>(
      {
        address: input.address,
        permissions: result.data.map((auth) => ({
          owner_address: auth.owner_address,
          owner_permission: auth.owner_permission,
          active_permissions: auth.active_permissions,
        })),
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_MULTISIG_QUERY_FAILED,
      `Failed to query multisig auth: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleMultiSigSubmitTx(
  input: MultiSigSubmitTxInput,
): Promise<McpResponse<MultiSigSubmitTxResult>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getMultiSig();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        'MultiSig capability not available. Configure multisig credentials.',
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.submitTransaction({
      address: input.address,
      function_selector: input.function_selector,
      expire_time: input.expire_time,
      transaction: {
        raw_data: {
          ref_block_bytes: input.transaction.raw_data.ref_block_bytes,
          ref_block_hash: input.transaction.raw_data.ref_block_hash,
          expiration: input.transaction.raw_data.expiration,
          contract: input.transaction.raw_data.contract.map((c) => ({
            type: c.type,
            parameter: c.parameter,
            Permission_id: c.Permission_id,
          })),
          timestamp: input.transaction.raw_data.timestamp,
          fee_limit: input.transaction.raw_data.fee_limit,
        },
        signature: input.transaction.signature,
      },
    });

    return createSuccessResponse<MultiSigSubmitTxResult>(
      {
        success: result.code === 0,
        code: result.code,
        message: result.message,
        data: result.data,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_MULTISIG_SUBMIT_FAILED,
      `Failed to submit multisig transaction: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

function stateText(state: number): string {
  switch (state) {
    case 0: return 'processing';
    case 1: return 'success';
    case 2: return 'failed';
    default: return `unknown(${state})`;
  }
}

export async function handleMultiSigListTx(
  input: MultiSigListTxInput,
): Promise<McpResponse<MultiSigListTxResult>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getMultiSig();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        'MultiSig capability not available. Configure multisig credentials.',
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.queryTransactionList({
      address: input.address,
      start: input.start ?? 0,
      limit: input.limit ?? 20,
      is_sign: input.is_sign,
      state: input.state ?? 255,
    });

    return createSuccessResponse<MultiSigListTxResult>(
      {
        address: input.address,
        total: result.data.total,
        rangeTotal: result.data.range_total,
        transactions: result.data.data.map((tx) => ({
          hash: tx.hash,
          contractType: tx.contract_type,
          originatorAddress: tx.originator_address,
          expireTime: tx.expire_time,
          threshold: tx.threshold,
          currentWeight: tx.current_weight,
          isSigned: tx.is_sign === 1,
          state: tx.state,
          stateText: stateText(tx.state),
          functionSelector: tx.function_selector,
          signatureProgress: tx.signature_progress.map((sp) => ({
            address: sp.address,
            weight: sp.weight,
            isSigned: sp.is_sign === 1,
            signTime: sp.sign_time,
          })),
        })),
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_MULTISIG_QUERY_FAILED,
      `Failed to list multisig transactions: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleMultiSigConnectWs(
  input: MultiSigConnectWsInput,
): Promise<McpResponse<MultiSigConnectWsResult>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getMultiSig();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        'MultiSig capability not available. Configure multisig credentials.',
        undefined,
        sessionId,
        startTime,
      );
    }

    if (cap.isWebSocketConnected()) {
      cap.disconnectWebSocket();
    }

    await cap.connectWebSocket(input.address, () => {
      // Transactions are pushed via WebSocket; the MCP server logs them.
      // Consumers can poll tl_multisig_list_tx for current state.
    });

    return createSuccessResponse<MultiSigConnectWsResult>(
      {
        connected: true,
        address: input.address,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_MULTISIG_WS_FAILED,
      `Failed to connect multisig WebSocket: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleMultiSigDisconnectWs(): Promise<
  McpResponse<MultiSigDisconnectWsResult>
> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getMultiSig();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        'MultiSig capability not available.',
        undefined,
        sessionId,
        startTime,
      );
    }

    cap.disconnectWebSocket();

    return createSuccessResponse<MultiSigDisconnectWsResult>(
      { disconnected: true },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_MULTISIG_WS_FAILED,
      `Failed to disconnect multisig WebSocket: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
