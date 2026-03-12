import type { A11yNodeTrimmed, TestIdItem } from './discovery.js';

export interface BuildToolResult {
  success: boolean;
  extensionPath: string;
  durationMs: number;
  error?: string;
}

export interface LaunchResult {
  sessionId: string;
  extensionId: string;
  extensionUrl: string;
  chainRunning?: boolean;
  fixture?: string;
}

export interface GetStateResult {
  currentScreen: string;
  currentUrl: string;
  isUnlocked: boolean;
  accountAddress?: string;
  accountName?: string;
  networkName?: string;
  chainId?: string;
  balanceTrx?: string;
  balanceBandwidth?: number;
  balanceEnergy?: number;
}

export interface ClickResult {
  clicked: boolean;
  target: string;
  pageClosedAfterClick: boolean;
}

export interface TypeResult {
  typed: boolean;
  target: string;
  textLength: number;
}

export interface WaitForResult {
  found: boolean;
  target: string;
  state: string;
}

export interface ScreenshotToolResult {
  path: string;
  width: number;
  height: number;
  base64?: string;
}

export interface DescribeScreenResult {
  state: GetStateResult;
  testIds?: TestIdItem[];
  a11yTree?: A11yNodeTrimmed;
  screenshot?: ScreenshotToolResult;
}

export interface NavigateResult {
  navigated: boolean;
  target: string;
  currentUrl: string;
}

export interface SwitchTabResult {
  switched: boolean;
  url: string;
  role: string;
}

export interface CloseTabResult {
  closed: boolean;
}

export interface WaitForNotificationResult {
  found: boolean;
  url: string;
}

export interface ClipboardResult {
  operation: 'read' | 'write';
  text?: string;
  success: boolean;
}

export interface SeedContractResult {
  name: string;
  address: string;
  txId: string;
  deployer: string;
}

export interface SeedContractsResult {
  contracts: SeedContractResult[];
  failedCount: number;
}

export interface GetContractAddressResult {
  name: string;
  address: string | null;
}

export interface ListContractsResult {
  contracts: Array<{
    name: string;
    address: string;
    deployer: string;
    deployedAt: string;
  }>;
}

export interface ContextResult {
  context: string;
  hasSession: boolean;
  sessionId?: string;
  capabilities: string[];
  canSwitchContext: boolean;
}

export interface KnowledgeStepSummary {
  timestamp: string;
  tool: string;
  screen: string;
  target?: string;
  outcome: string;
  durationMs?: number;
}

export interface KnowledgeSessionSummary {
  sessionId: string;
  createdAt: string;
  goal?: string;
  flowTags: string[];
  stepCount: number;
}

export interface KnowledgeSummarizeResult {
  sessionId: string;
  recipe: Array<{
    step: number;
    action: string;
    target?: string;
    screen: string;
    note?: string;
  }>;
}

// ── MultiSig ─────────────────────────────────────

export interface MultiSigQueryAuthResult {
  address: string;
  permissions: Array<{
    owner_address: string;
    owner_permission: {
      operations: string;
      threshold: number;
      weight: number;
    } | null;
    active_permissions: Array<{
      operations: string;
      threshold: number;
      weight: number;
    }>;
  }>;
}

export interface MultiSigSubmitTxResult {
  success: boolean;
  code: number;
  message: string;
  data?: unknown;
}

export interface MultiSigListTxResult {
  address: string;
  total: number;
  rangeTotal: number;
  transactions: Array<{
    hash: string;
    contractType: string;
    originatorAddress: string;
    expireTime: number;
    threshold: number;
    currentWeight: number;
    isSigned: boolean;
    state: number;
    stateText: string;
    functionSelector?: string;
    signatureProgress: Array<{
      address: string;
      weight: number;
      isSigned: boolean;
      signTime: number;
    }>;
  }>;
}

export interface MultiSigConnectWsResult {
  connected: boolean;
  address: string;
}

export interface MultiSigDisconnectWsResult {
  disconnected: boolean;
}

// ── Scroll / Keyboard / Evaluate ─────────────────

export interface ScrollResult {
  scrolled: boolean;
  target?: string;
  direction?: string;
  amount?: number;
}

export interface KeyboardResult {
  executed: boolean;
  key?: string;
  textLength?: number;
}

export interface EvaluateResult {
  success: boolean;
  result?: unknown;
}

export interface RunStepsResult {
  completed: number;
  total: number;
  results: Array<{
    step: number;
    tool: string;
    ok: boolean;
    result?: unknown;
    error?: string;
  }>;
  stoppedAtStep?: number;
}

export interface ListTestIdsResult {
  testIds: TestIdItem[];
  count: number;
}

export interface A11ySnapshotResult {
  tree: A11yNodeTrimmed;
  refCount: number;
}

// ── On-chain ──────────────────────────────────────

export interface ChainGetAddressResult {
  address: string;
  address_hex: string;
}

export type ChainGetAccountResult = import('../../capabilities/types.js').ChainAccountInfo;
export type ChainGetTokensResult = import('../../capabilities/types.js').ChainTokensInfo;

export interface ChainSendResult {
  success: boolean;
  tx_id: string;
  token_type: string;
  amount: string;
  to: string;
}

export type ChainGetTxResult = import('../../capabilities/types.js').ChainTransactionInfo;
export type ChainGetHistoryResult = import('../../capabilities/types.js').ChainTransactionList;

export interface ChainStakeResult {
  success: boolean;
  tx_id: string;
  action: string;
  amount_trx: number;
  resource: string;
}

export type ChainResourceResult = import('../../capabilities/types.js').ChainResourceResult;
export type ChainSwapResult = import('../../capabilities/types.js').ChainSwapResult;

export interface ChainSetupMultisigResult {
  success: boolean;
  tx_id: string;
}

export interface ChainCreateMultisigTxResult {
  transaction: Record<string, unknown>;
  tx_id: string;
}

export interface ChainSignMultisigTxResult {
  transaction: Record<string, unknown>;
  tx_id: string;
  signature: string;
}

// ── GasFree ──────────────────────────────────────

export type GasFreeGetAccountResult = import('../../capabilities/types.js').GasFreeAccountInfo;
export type GasFreeGetTransactionsResult = import('../../capabilities/types.js').GasFreeTransactionList;

export interface GasFreeSendResult {
  success: boolean;
  tx_id?: string;
  message: string;
  status: string;
}

// ── Staking ──────────────────────────────────────

export type ChainGetStakingResult = import('../../capabilities/types.js').ChainStakingInfo;

// ── SunSwap V3 ──────────────────────────────────

export type ChainSwapV3Result = import('../../capabilities/types.js').ChainSwapV3Result;
