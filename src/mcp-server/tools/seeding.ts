import type {
  SeedContractInput,
  SeedContractsInput,
  GetContractAddressInput,
} from '../types/tool-inputs.js';
import type {
  SeedContractResult,
  SeedContractsResult,
  GetContractAddressResult,
  ListContractsResult,
} from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import type { SmartContractName } from '../../capabilities/types.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleSeedContract(
  input: SeedContractInput,
): Promise<McpResponse<SeedContractResult>> {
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

  const seedingCap = sm.getContractSeedingCapability?.();
  if (!seedingCap) {
    return createErrorResponse(
      ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
      'Contract seeding capability is not available. This is only available in e2e mode.',
      undefined,
      sessionId,
      startTime,
    );
  }

  try {
    const result = await seedingCap.deployContract(
      input.name as SmartContractName,
      {
        deployer: input.deployer,
        feeLimit: input.feeLimit,
      },
    );

    return createSuccessResponse<SeedContractResult>(
      {
        name: result.name,
        address: result.address,
        txId: result.txId,
        deployer: result.deployer,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CONTRACT_DEPLOY_FAILED,
      `Failed to deploy ${input.name}: ${extractErrorMessage(error)}`,
      { contractName: input.name },
      sessionId,
      startTime,
    );
  }
}

export async function handleSeedContracts(
  input: SeedContractsInput,
): Promise<McpResponse<SeedContractsResult>> {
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

  const seedingCap = sm.getContractSeedingCapability?.();
  if (!seedingCap) {
    return createErrorResponse(
      ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
      'Contract seeding capability is not available.',
      undefined,
      sessionId,
      startTime,
    );
  }

  try {
    const results = await seedingCap.deployContracts(
      input.names as SmartContractName[],
      { deployer: input.deployer },
    );

    const contracts = results.map((r) => ({
      name: r.name,
      address: r.address,
      txId: r.txId,
      deployer: r.deployer,
    }));

    return createSuccessResponse<SeedContractsResult>(
      {
        contracts,
        failedCount: input.names.length - contracts.length,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_CONTRACT_DEPLOY_FAILED,
      `Failed to deploy contracts: ${extractErrorMessage(error)}`,
      { names: input.names },
      sessionId,
      startTime,
    );
  }
}

export async function handleGetContractAddress(
  input: GetContractAddressInput,
): Promise<McpResponse<GetContractAddressResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  const seedingCap = sm.getContractSeedingCapability?.();
  if (!seedingCap) {
    return createErrorResponse(
      ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
      'Contract seeding capability is not available.',
      undefined,
      sessionId,
      startTime,
    );
  }

  const address = seedingCap.getContractAddress(input.name);

  return createSuccessResponse<GetContractAddressResult>(
    { name: input.name, address },
    sessionId,
    startTime,
  );
}

export async function handleListContracts(): Promise<
  McpResponse<ListContractsResult>
> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  const seedingCap = sm.getContractSeedingCapability?.();
  if (!seedingCap) {
    return createErrorResponse(
      ErrorCodes.TL_CAPABILITY_NOT_AVAILABLE,
      'Contract seeding capability is not available.',
      undefined,
      sessionId,
      startTime,
    );
  }

  const contracts = seedingCap.listDeployedContracts();

  return createSuccessResponse<ListContractsResult>(
    { contracts },
    sessionId,
    startTime,
  );
}
