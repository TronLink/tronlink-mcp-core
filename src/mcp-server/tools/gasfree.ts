import type {
  GasFreeGetAccountInput,
  GasFreeGetTransactionsInput,
  GasFreeSendInput,
} from '../types/tool-inputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

function getGasFree() {
  const sm = getSessionManager();
  const cap = sm.getGasFreeCapability?.();
  return cap;
}

const NO_CAPABILITY_MSG =
  'GasFree capability not available. Set TL_GASFREE_BASE_URL.';

// ── 1. gasfree_get_account ──────────────────────────

export async function handleGasFreeGetAccount(
  input: GasFreeGetAccountInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getGasFree();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getAccount(input.address);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_GASFREE_QUERY_FAILED,
      `Failed to get GasFree account: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 2. gasfree_get_transactions ─────────────────────

export async function handleGasFreeGetTransactions(
  input: GasFreeGetTransactionsInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getGasFree();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getTransactions(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_GASFREE_QUERY_FAILED,
      `Failed to get GasFree transactions: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 3. gasfree_send ─────────────────────────────────

export async function handleGasFreeSend(
  input: GasFreeSendInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getGasFree();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify account is eligible and token is supported
    const onChain = getSessionManager().getOnChainCapability?.();
    if (onChain) {
      const account = await cap.getAccount();
      if (!account.is_eligible) {
        return createErrorResponse(
          ErrorCodes.TL_GASFREE_SEND_FAILED,
          `Address ${account.address} is not eligible for GasFree transactions`,
          { address: account.address },
          sessionId,
          startTime,
        );
      }

      const supportedToken = account.supported_tokens.find(
        (t) => t.contract_address.toLowerCase() === input.contract_address.toLowerCase(),
      );
      if (!supportedToken) {
        return createErrorResponse(
          ErrorCodes.TL_GASFREE_SEND_FAILED,
          `Token ${input.contract_address} is not supported for GasFree transfers`,
          { supported_tokens: account.supported_tokens.map((t) => t.symbol) },
          sessionId,
          startTime,
        );
      }

      if (account.daily_quota_remaining <= 0) {
        return createErrorResponse(
          ErrorCodes.TL_GASFREE_SEND_FAILED,
          'Daily GasFree quota exhausted. Try again tomorrow.',
          { daily_used: supportedToken.daily_used, daily_limit: supportedToken.daily_limit },
          sessionId,
          startTime,
        );
      }

      // Check token balance
      const tokens = await onChain.getTokens();
      const tokenBalance = tokens.trc20.find(
        (t) => t.contract_address.toLowerCase() === input.contract_address.toLowerCase(),
      );
      const balance = BigInt(tokenBalance?.balance ?? '0');
      const amount = BigInt(input.amount);
      if (balance < amount) {
        return createErrorResponse(
          ErrorCodes.TL_GASFREE_SEND_FAILED,
          `Insufficient token balance: have ${tokenBalance?.balance ?? '0'}, need ${input.amount}`,
          { balance: tokenBalance?.balance ?? '0', required: input.amount },
          sessionId,
          startTime,
        );
      }
    }

    const result = await cap.send(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_GASFREE_SEND_FAILED,
      `Failed to send GasFree transaction: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
