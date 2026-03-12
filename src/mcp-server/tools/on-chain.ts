import type {
  ChainGetAddressInput,
  ChainGetAccountInput,
  ChainGetTokensInput,
  ChainSendInput,
  ChainGetTxInput,
  ChainGetHistoryInput,
  ChainStakeInput,
  ChainResourceInput,
  ChainSwapInput,
  ChainSetupMultisigInput,
  ChainCreateMultisigTxInput,
  ChainSignMultisigTxInput,
  ChainGetStakingInput,
  ChainSwapV3Input,
} from '../types/tool-inputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

function getOnChain() {
  const sm = getSessionManager();
  const cap = sm.getOnChainCapability?.();
  return cap;
}

const NO_CAPABILITY_MSG =
  'On-chain capability not available. Set TL_CHAIN_PRIVATE_KEY and TL_TRONGRID_URL.';

// ── 1. chain_get_address ──────────────────────────────

export async function handleChainGetAddress(
  _input: ChainGetAddressInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getAddress();
    return createSuccessResponse(
      { address: result.address, address_hex: result.addressHex },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_QUERY_FAILED,
      `Failed to get address: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 2. chain_get_account ──────────────────────────────

export async function handleChainGetAccount(
  input: ChainGetAccountInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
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
      ErrorCodes.TL_CHAIN_QUERY_FAILED,
      `Failed to get account: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 3. chain_get_tokens ───────────────────────────────

export async function handleChainGetTokens(
  input: ChainGetTokensInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getTokens(input.address);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_QUERY_FAILED,
      `Failed to get tokens: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 4. chain_send ─────────────────────────────────────

export async function handleChainSend(
  input: ChainSendInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify sufficient balance
    const tokenType = (input.token_type || 'TRX').toUpperCase();
    if (tokenType === 'TRX') {
      const account = await cap.getAccount();
      const balanceSun = account.balance_sun;
      const amountSun = Math.round(Number(input.amount) * 1_000_000);
      if (balanceSun < amountSun) {
        return createErrorResponse(
          ErrorCodes.TL_CHAIN_SEND_FAILED,
          `Insufficient TRX balance: have ${account.balance_trx} TRX, need ${input.amount} TRX`,
          { balance_trx: account.balance_trx, required: input.amount },
          sessionId,
          startTime,
        );
      }
    } else if (tokenType === 'TRC20' && input.contract_address) {
      const tokens = await cap.getTokens();
      const token = tokens.trc20.find(
        (t) => t.contract_address.toLowerCase() === input.contract_address!.toLowerCase(),
      );
      const balance = BigInt(token?.balance ?? '0');
      const amount = BigInt(input.amount);
      if (balance < amount) {
        return createErrorResponse(
          ErrorCodes.TL_CHAIN_SEND_FAILED,
          `Insufficient token balance: have ${token?.balance ?? '0'}, need ${input.amount}`,
          { balance: token?.balance ?? '0', required: input.amount },
          sessionId,
          startTime,
        );
      }
    }

    const result = await cap.send(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SEND_FAILED,
      `Failed to send: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 5. chain_get_tx ───────────────────────────────────

export async function handleChainGetTx(
  input: ChainGetTxInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getTransaction(input.tx_id);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_QUERY_FAILED,
      `Failed to get transaction: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 6. chain_get_history ──────────────────────────────

export async function handleChainGetHistory(
  input: ChainGetHistoryInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getHistory(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_QUERY_FAILED,
      `Failed to get history: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 7. chain_stake ────────────────────────────────────

export async function handleChainStake(
  input: ChainStakeInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify sufficient balance for freeze, or existing stake for unfreeze
    if (input.action === 'freeze') {
      const account = await cap.getAccount();
      const balanceTrx = Number(account.balance_trx);
      if (balanceTrx < input.amount_trx) {
        return createErrorResponse(
          ErrorCodes.TL_CHAIN_SEND_FAILED,
          `Insufficient TRX balance for staking: have ${account.balance_trx} TRX, need ${input.amount_trx} TRX`,
          { balance_trx: account.balance_trx, required: input.amount_trx },
          sessionId,
          startTime,
        );
      }
    } else if (input.action === 'unfreeze') {
      const stakingInfo = await cap.getStakingInfo();
      const resource = input.resource || 'BANDWIDTH';
      const frozenSun = resource === 'ENERGY' ? stakingInfo.frozen_energy_sun : stakingInfo.frozen_bandwidth_sun;
      const amountSun = Math.round(input.amount_trx * 1_000_000);
      if (frozenSun < amountSun) {
        const frozenTrx = resource === 'ENERGY' ? stakingInfo.frozen_energy_trx : stakingInfo.frozen_bandwidth_trx;
        return createErrorResponse(
          ErrorCodes.TL_CHAIN_SEND_FAILED,
          `Insufficient frozen ${resource}: have ${frozenTrx} TRX frozen, need ${input.amount_trx} TRX`,
          { frozen_trx: frozenTrx, required: input.amount_trx },
          sessionId,
          startTime,
        );
      }
    }

    const result = await cap.stake(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SEND_FAILED,
      `Failed to stake: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 8. chain_resource ─────────────────────────────────

export async function handleChainResource(
  input: ChainResourceInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify resources for delegate, or existing delegation for undelegate
    if (input.action === 'delegate') {
      const stakingInfo = await cap.getStakingInfo();
      const resource = input.resource || 'BANDWIDTH';
      const frozenSun = resource === 'ENERGY' ? stakingInfo.frozen_energy_sun : stakingInfo.frozen_bandwidth_sun;
      if (frozenSun <= 0) {
        return createErrorResponse(
          ErrorCodes.TL_CHAIN_QUERY_FAILED,
          `No frozen ${resource} available for delegation. Freeze TRX first.`,
          { frozen_sun: frozenSun },
          sessionId,
          startTime,
        );
      }
    } else if (input.action === 'undelegate') {
      const delegations = await cap.resource({ action: 'query', resource: input.resource });
      if (!delegations.delegations || delegations.delegations.length === 0) {
        return createErrorResponse(
          ErrorCodes.TL_CHAIN_QUERY_FAILED,
          'No active resource delegations found to undelegate.',
          undefined,
          sessionId,
          startTime,
        );
      }
    }

    const result = await cap.resource(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_QUERY_FAILED,
      `Failed to manage resource: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 9. chain_swap ─────────────────────────────────────

export async function handleChainSwap(
  input: ChainSwapInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify balance before executing swap
    if (input.action === 'execute') {
      const isTrxIn = input.from_token.toUpperCase() === 'TRX';
      if (isTrxIn) {
        const account = await cap.getAccount();
        const balanceSun = account.balance_sun;
        const amountSun = Math.round(Number(input.amount) * 1_000_000);
        if (balanceSun < amountSun) {
          return createErrorResponse(
            ErrorCodes.TL_CHAIN_SWAP_FAILED,
            `Insufficient TRX balance for swap: have ${account.balance_trx} TRX, need ${input.amount}`,
            { balance_trx: account.balance_trx, required: input.amount },
            sessionId,
            startTime,
          );
        }
      } else {
        const tokens = await cap.getTokens();
        const token = tokens.trc20.find(
          (t) => t.contract_address.toLowerCase() === input.from_token.toLowerCase(),
        );
        const balance = BigInt(token?.balance ?? '0');
        const amount = BigInt(input.amount);
        if (balance < amount) {
          return createErrorResponse(
            ErrorCodes.TL_CHAIN_SWAP_FAILED,
            `Insufficient token balance for swap: have ${token?.balance ?? '0'}, need ${input.amount}`,
            { balance: token?.balance ?? '0', required: input.amount },
            sessionId,
            startTime,
          );
        }
      }
    }

    const result = await cap.swap(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SWAP_FAILED,
      `Failed to swap: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 10. chain_setup_multisig ──────────────────────────

export async function handleChainSetupMultisig(
  input: ChainSetupMultisigInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify sufficient TRX balance (100 TRX fee)
    const account = await cap.getAccount();
    const balanceTrx = Number(account.balance_trx);
    if (balanceTrx < 100) {
      return createErrorResponse(
        ErrorCodes.TL_CHAIN_SEND_FAILED,
        `Insufficient TRX for multisig setup: have ${account.balance_trx} TRX, need at least 100 TRX`,
        { balance_trx: account.balance_trx, required: 100 },
        sessionId,
        startTime,
      );
    }

    const result = await cap.setupMultisig(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SEND_FAILED,
      `Failed to setup multisig: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 11. chain_create_multisig_tx ──────────────────────

export async function handleChainCreateMultisigTx(
  input: ChainCreateMultisigTxInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify multisig permissions exist
    const account = await cap.getAccount();
    const activePerms = account.permissions?.active;
    if (!activePerms || (Array.isArray(activePerms) && activePerms.length === 0)) {
      return createErrorResponse(
        ErrorCodes.TL_CHAIN_SEND_FAILED,
        'No active multisig permissions found. Set up multisig first with chain_setup_multisig.',
        { permissions: account.permissions },
        sessionId,
        startTime,
      );
    }

    const result = await cap.createMultisigTx(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SEND_FAILED,
      `Failed to create multisig tx: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 12. chain_sign_multisig_tx ────────────────────────

export async function handleChainSignMultisigTx(
  input: ChainSignMultisigTxInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.signMultisigTx(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SEND_FAILED,
      `Failed to sign multisig tx: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 13. chain_get_staking ────────────────────────────

export async function handleChainGetStaking(
  input: ChainGetStakingInput,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    const result = await cap.getStakingInfo(input.address);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_STAKING_FAILED,
      `Failed to get staking info: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

// ── 14. chain_swap_v3 ────────────────────────────────

export async function handleChainSwapV3(
  input: ChainSwapV3Input,
): Promise<McpResponse<unknown>> {
  const startTime = Date.now();
  const sessionId = getSessionManager().getSessionId();

  try {
    const cap = getOnChain();
    if (!cap) {
      return createErrorResponse(
        ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
        NO_CAPABILITY_MSG,
        undefined,
        sessionId,
        startTime,
      );
    }

    // Pre-check: verify balance before executing swap
    if (input.action === 'execute') {
      const isTrxIn = input.from_token.toUpperCase() === 'TRX';
      if (isTrxIn) {
        const account = await cap.getAccount();
        const balanceSun = account.balance_sun;
        const amountSun = Math.round(Number(input.amount) * 1_000_000);
        if (balanceSun < amountSun) {
          return createErrorResponse(
            ErrorCodes.TL_CHAIN_SWAP_FAILED,
            `Insufficient TRX balance for swap: have ${account.balance_trx} TRX, need ${input.amount}`,
            { balance_trx: account.balance_trx, required: input.amount },
            sessionId,
            startTime,
          );
        }
      } else {
        const tokens = await cap.getTokens();
        const token = tokens.trc20.find(
          (t) => t.contract_address.toLowerCase() === input.from_token.toLowerCase(),
        );
        const balance = BigInt(token?.balance ?? '0');
        const amount = BigInt(input.amount);
        if (balance < amount) {
          return createErrorResponse(
            ErrorCodes.TL_CHAIN_SWAP_FAILED,
            `Insufficient token balance for swap: have ${token?.balance ?? '0'}, need ${input.amount}`,
            { balance: token?.balance ?? '0', required: input.amount },
            sessionId,
            startTime,
          );
        }
      }
    }

    const result = await cap.swapV3(input);
    return createSuccessResponse(result, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CHAIN_SWAP_FAILED,
      `Failed to swap V3: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
