/**
 * Input types for all TronLink MCP tools.
 */

export interface BuildInput {
  target?: string;
  mode?: string;
}

export interface LaunchInput {
  fixture?: string;
  fixtureData?: Record<string, unknown>;
  startChain?: boolean;
  headless?: boolean;
  extensionPath?: string;
}

export interface CleanupInput {
  force?: boolean;
}

export interface NavigateInput {
  target:
    | 'home'
    | 'settings'
    | 'send'
    | 'receive'
    | 'swap'
    | 'notification'
    | 'assets'
    | 'address_book'
    | 'node_management'
    | 'dapp_list'
    | 'url';
  url?: string;
}

export interface TargetSelection {
  /** Accessibility reference (e.g. "e1", "e2") */
  a11yRef?: string;
  /** data-testid attribute value */
  testId?: string;
  /** CSS selector */
  selector?: string;
}

export interface ClickInput extends TargetSelection {
  /** Timeout in ms */
  timeout?: number;
  /** Whether to force click */
  force?: boolean;
}

export interface TypeInput extends TargetSelection {
  text: string;
  /** Clear existing text before typing */
  clear?: boolean;
  /** Timeout in ms */
  timeout?: number;
}

export interface WaitForInput extends TargetSelection {
  /** State to wait for: 'visible' | 'hidden' | 'attached' | 'detached' */
  state?: string;
  /** Timeout in ms */
  timeout?: number;
}

export interface ScreenshotInput {
  /** Target: 'extension' | 'dapp' | 'active' */
  target?: string;
  /** Full page screenshot */
  fullPage?: boolean;
}

export interface DescribeScreenInput {
  /** Include screenshot in response */
  includeScreenshot?: boolean;
  /** Include full a11y tree */
  includeA11y?: boolean;
  /** Include test IDs */
  includeTestIds?: boolean;
}

export interface SwitchTabInput {
  /** Role of the tab: 'extension' | 'dapp' | 'notification' */
  role?: string;
  /** URL pattern to match */
  urlPattern?: string;
}

export interface CloseTabInput {
  /** Role of the tab to close */
  role?: string;
  /** URL pattern to match */
  urlPattern?: string;
}

export interface WaitForNotificationInput {
  /** Timeout in ms */
  timeout?: number;
}

export interface ClipboardInput {
  /** Operation: 'read' | 'write' */
  operation: 'read' | 'write';
  /** Text to write (required for write) */
  text?: string;
}

export interface SeedContractInput {
  /** Contract type to deploy */
  name: string;
  /** Deployer address or private key */
  deployer?: string;
  /** Fee limit in SUN */
  feeLimit?: number;
}

export interface SeedContractsInput {
  /** Contract types to deploy */
  names: string[];
  /** Deployer address or private key */
  deployer?: string;
}

export interface GetContractAddressInput {
  name: string;
}

export interface SetContextInput {
  context: 'e2e' | 'prod';
  options?: Record<string, unknown>;
}

export interface KnowledgeLastInput {
  /** Number of steps to retrieve */
  n?: number;
  /** Scope: 'session' | 'global' */
  scope?: string;
}

export interface KnowledgeSearchInput {
  /** Search query */
  query: string;
  /** Scope: 'session' | 'global' */
  scope?: string;
  /** Max results */
  limit?: number;
}

export interface KnowledgeSummarizeInput {
  /** Session ID to summarize (defaults to current) */
  sessionId?: string;
}

export interface KnowledgeSessionsInput {
  /** Max sessions to list */
  limit?: number;
}

// ── MultiSig ─────────────────────────────────────

export interface MultiSigQueryAuthInput {
  /** TRON address to query multisig permissions for */
  address: string;
}

export interface MultiSigSubmitTxInput {
  /** Signer address */
  address: string;
  /** Contract function selector */
  function_selector?: string;
  /** Expiration timestamp in ms (default: 24 hours from now) */
  expire_time?: number;
  /** Signed transaction object */
  transaction: {
    raw_data: {
      ref_block_bytes: string;
      ref_block_hash: string;
      expiration: number;
      contract: Array<{
        type: string;
        parameter: {
          value: Record<string, unknown>;
          type_url: string;
        };
        Permission_id?: number;
      }>;
      timestamp: number;
      fee_limit?: number | null;
    };
    signature?: string[];
  };
}

export interface MultiSigListTxInput {
  /** TRON address */
  address: string;
  /** Pagination start index */
  start?: number;
  /** Page size */
  limit?: number;
  /** Filter signed/unsigned */
  is_sign?: boolean;
  /** Transaction state filter */
  state?: number;
}

export interface MultiSigConnectWsInput {
  /** TRON address to subscribe */
  address: string;
}

// ── Scroll / Keyboard / Evaluate ─────────────────

export interface ScrollInput extends TargetSelection {
  /** Scroll direction */
  direction?: 'up' | 'down' | 'left' | 'right';
  /** Scroll amount in pixels (default: 500) */
  amount?: number;
  /** Timeout in ms */
  timeout?: number;
}

export interface KeyboardInput {
  /** Key or key combination (e.g. "Enter", "Control+A", "PageDown") */
  key?: string;
  /** Text to type via keyboard events (character by character) */
  text?: string;
  /** Delay between keystrokes in ms (default: 0) */
  delay?: number;
}

export interface EvaluateInput {
  /** JavaScript expression to evaluate in page context */
  script: string;
  /** Timeout in ms (default: 30000) */
  timeout?: number;
}

export interface RunStepsInput {
  /** Steps to execute */
  steps: Array<{
    tool: string;
    input: Record<string, unknown>;
  }>;
  /** Stop on first error */
  stopOnError?: boolean;
}

// ── On-chain ──────────────────────────────────────

export interface ChainGetAddressInput {}

export interface ChainGetAccountInput {
  address?: string;
}

export interface ChainGetTokensInput {
  address?: string;
}

export interface ChainSendInput {
  to: string;
  amount: string;
  token_type?: 'TRX' | 'TRC10' | 'TRC20';
  token_id?: string;
  contract_address?: string;
  memo?: string;
}

export interface ChainGetTxInput {
  tx_id: string;
}

export interface ChainGetHistoryInput {
  address?: string;
  limit?: number;
  fingerprint?: string;
  only_to?: boolean;
  only_from?: boolean;
}

export interface ChainStakeInput {
  action: 'freeze' | 'unfreeze';
  amount_trx: number;
  resource?: 'BANDWIDTH' | 'ENERGY';
}

export interface ChainResourceInput {
  action: 'delegate' | 'undelegate' | 'query';
  resource?: 'BANDWIDTH' | 'ENERGY';
  receiver?: string;
  amount_trx?: number;
  lock?: boolean;
}

export interface ChainSwapInput {
  action: 'estimate' | 'execute';
  from_token: string;
  to_token: string;
  amount: string;
  slippage?: number;
}

export interface ChainSetupMultisigInput {
  cosigner_addresses: string[];
  threshold: number;
  permission_name?: string;
}

export interface ChainCreateMultisigTxInput {
  to: string;
  amount_sun: number;
  permission_id?: number;
}

export interface ChainSignMultisigTxInput {
  transaction: Record<string, unknown>;
  use_cosigner?: boolean;
}

// ── GasFree ──────────────────────────────────────

export interface GasFreeGetAccountInput {
  address?: string;
}

export interface GasFreeGetTransactionsInput {
  address?: string;
  limit?: number;
  offset?: number;
  status?: 'pending' | 'success' | 'failed' | 'all';
}

export interface GasFreeSendInput {
  to: string;
  amount: string;
  contract_address: string;
}

// ── Staking ──────────────────────────────────────

export interface ChainGetStakingInput {
  address?: string;
}

// ── SunSwap V3 ──────────────────────────────────

export interface ChainSwapV3Input {
  action: 'estimate' | 'execute';
  from_token: string;
  to_token: string;
  amount: string;
  fee_tier?: number;
  slippage?: number;
  sqrt_price_limit?: string;
}
