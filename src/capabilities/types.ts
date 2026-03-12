/**
 * Capability interfaces for TronLink MCP Core.
 * Consumers implement these to inject specific functionality.
 */

/**
 * Build the TronLink extension from source.
 */
export interface BuildCapability {
  build(options?: BuildOptions): Promise<BuildResult>;
  getExtensionPath(): string;
  isBuilt(): Promise<boolean>;
}

export interface BuildOptions {
  /** Build target: 'chrome' | 'firefox' */
  target?: string;
  /** Build mode: 'development' | 'production' */
  mode?: string;
  /** Enable MV2 build */
  mv2?: boolean;
}

export interface BuildResult {
  success: boolean;
  extensionPath: string;
  durationMs: number;
  error?: string;
}

/**
 * Manage wallet state fixtures (pre-configured wallet states).
 */
export interface FixtureCapability {
  start(state: WalletState): Promise<void>;
  stop(): Promise<void>;
  getDefaultState(): WalletState;
  getOnboardingState(): WalletState;
  resolvePreset(presetName: string): WalletState;
}

export interface WalletState {
  /** Preset name: 'default' | 'onboarding' | 'custom' */
  preset: string;
  /** Whether the wallet is unlocked */
  isUnlocked?: boolean;
  /** Accounts to set up */
  accounts?: WalletAccountState[];
  /** Selected network */
  network?: string;
  /** Custom state data */
  data?: Record<string, unknown>;
}

export interface WalletAccountState {
  address: string;
  privateKey?: string;
  mnemonic?: string;
  balanceTrx?: string;
  balanceBandwidth?: number;
  balanceEnergy?: number;
  tokens?: Array<{
    name: string;
    symbol: string;
    type: 'TRC20' | 'TRC10' | 'TRC721';
    contractAddress?: string;
    balance?: string;
  }>;
}

/**
 * Control a local TRON blockchain node (e.g., tron-quickstart or Nile testnet).
 */
export interface ChainCapability {
  start(): Promise<void>;
  stop(): Promise<void>;
  isRunning(): boolean;
  setPort(port: number): void;
  getPort(): number;
  /** Get the RPC URL for connecting */
  getRpcUrl(): string;
  /** Get available test accounts with TRX balances */
  getTestAccounts(): Promise<TestAccount[]>;
}

export interface TestAccount {
  address: string;
  privateKey: string;
  balanceTrx: string;
}

/**
 * Deploy and manage smart contracts on the TRON network.
 */
export interface ContractSeedingCapability {
  deployContract(
    name: SmartContractName,
    options?: DeployOptions,
  ): Promise<ContractDeployment>;
  deployContracts(
    names: SmartContractName[],
    options?: DeployOptions,
  ): Promise<ContractDeployment[]>;
  getContractAddress(name: string): string | null;
  listDeployedContracts(): ContractInfo[];
  getAvailableContracts(): SmartContractName[];
  clearRegistry(): void;
  initialize(): void;
}

export type SmartContractName =
  | 'trc20'
  | 'trc721'
  | 'trc1155'
  | 'trc10'
  | 'multisig'
  | 'staking'
  | 'energy_rental';

export interface DeployOptions {
  deployer?: string;
  privateKey?: string;
  feeLimit?: number;
  callValue?: number;
  parameters?: unknown[];
}

export interface ContractDeployment {
  name: string;
  address: string;
  txId: string;
  deployer: string;
  abi?: unknown[];
}

export interface ContractInfo {
  name: string;
  address: string;
  deployer: string;
  deployedAt: string;
}

/**
 * Capture and detect wallet state from the extension UI.
 */
export interface StateSnapshotCapability {
  getState(
    page: import('playwright').Page,
    options?: StateOptions,
  ): Promise<StateSnapshot>;
  detectCurrentScreen(page: import('playwright').Page): Promise<string>;
}

export interface StateOptions {
  includeBalance?: boolean;
  includeTokens?: boolean;
  includeNetwork?: boolean;
}

export interface StateSnapshot {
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
  tokens?: Array<{
    name: string;
    symbol: string;
    balance: string;
    type: string;
  }>;
}

/**
 * Mock API server for isolated testing.
 */
export interface MockServerCapability {
  start(): Promise<void>;
  stop(): Promise<void>;
  isRunning(): boolean;
  getServer(): unknown;
  getPort(): number;
}

/**
 * Multi-signature transaction service capability.
 * Manages multisig permission queries, transaction submission, and real-time monitoring.
 */
export interface MultiSigCapability {
  /** Query multisig permissions for an address */
  queryAuth(address: string): Promise<MultiSigAuthResult>;
  /** Submit a signed multisig transaction */
  submitTransaction(params: MultiSigSubmitParams): Promise<MultiSigSubmitResult>;
  /** Query multisig transaction list */
  queryTransactionList(params: MultiSigListParams): Promise<MultiSigListResult>;
  /** Connect WebSocket to listen for pending multisig transactions */
  connectWebSocket(
    address: string,
    onTransaction: (tx: MultiSigTransactionDetail | MultiSigTransactionDetail[]) => void,
  ): Promise<void>;
  /** Disconnect WebSocket */
  disconnectWebSocket(): void;
  /** Check if WebSocket is connected */
  isWebSocketConnected(): boolean;
}

// ── MultiSig types ──────────────────────────────────

export interface MultiSigPermission {
  operations: string;
  threshold: number;
  weight: number;
}

export interface MultiSigAddressAuth {
  owner_address: string;
  owner_permission: MultiSigPermission | null;
  active_permissions: MultiSigPermission[];
}

export interface MultiSigAuthResult {
  code: number;
  message: string;
  data: MultiSigAddressAuth[];
}

export interface MultiSigTransactionContract {
  type: string;
  parameter: {
    value: Record<string, unknown>;
    type_url: string;
  };
  provider?: string | null;
  ContractName?: string | null;
  Permission_id?: number;
}

export interface MultiSigTransactionRawData {
  ref_block_bytes: string;
  ref_block_num?: number | null;
  ref_block_hash: string;
  expiration: number;
  auths?: unknown[] | null;
  data?: string;
  contract: MultiSigTransactionContract[];
  scripts?: string;
  timestamp: number;
  fee_limit?: number | null;
}

export interface MultiSigTransaction {
  txID?: string;
  raw_data: MultiSigTransactionRawData;
  signature?: string[];
  raw_data_hex?: string;
  visible?: boolean;
}

export interface MultiSigSubmitParams {
  address: string;
  function_selector?: string;
  transaction: MultiSigTransaction;
  /** Expiration timestamp in ms (default: Date.now() + 24h) */
  expire_time?: number;
}

export interface MultiSigSubmitResult {
  code: number;
  message: string;
  data?: unknown;
}

export interface MultiSigSignatureProgress {
  address: string;
  weight: number;
  is_sign: number;
  sign_time: number;
}

export interface MultiSigTransactionDetail {
  hash: string;
  contract_type: string;
  originator_address: string;
  expire_time: number;
  threshold: number;
  current_weight: number;
  is_sign: number;
  signature_progress: MultiSigSignatureProgress[];
  contract_data: Record<string, unknown>;
  current_transaction: MultiSigTransaction;
  state: number;
  function_selector?: string;
}

export interface MultiSigListParams {
  address: string;
  start: number;
  limit: number;
  is_sign?: boolean;
  state: number;
}

export interface MultiSigListResult {
  code: number;
  message: string;
  data: {
    total: number;
    range_total: number;
    data: MultiSigTransactionDetail[];
  };
}

// ── On-chain capability ─────────────────────────────

export interface OnChainCapability {
  getAddress(): Promise<{ address: string; addressHex: string }>;
  getAccount(address?: string): Promise<ChainAccountInfo>;
  getTokens(address?: string): Promise<ChainTokensInfo>;
  send(params: ChainSendParams): Promise<ChainTxResult>;
  getTransaction(txId: string): Promise<ChainTransactionInfo>;
  getHistory(params: ChainHistoryParams): Promise<ChainTransactionList>;
  stake(params: ChainStakeParams): Promise<ChainTxResult>;
  resource(params: ChainResourceParams): Promise<ChainResourceResult>;
  swap(params: ChainSwapParams): Promise<ChainSwapResult>;
  setupMultisig(params: ChainSetupMultisigParams): Promise<ChainTxResult>;
  createMultisigTx(params: ChainCreateMultisigTxParams): Promise<ChainUnsignedTxResult>;
  signMultisigTx(params: ChainSignMultisigTxParams): Promise<ChainSignedTxResult>;
  getStakingInfo(address?: string): Promise<ChainStakingInfo>;
  swapV3(params: ChainSwapV3Params): Promise<ChainSwapV3Result>;
}

export interface ChainAccountInfo {
  address: string;
  balance_trx: string;
  balance_sun: number;
  bandwidth: { free_net_used: number; free_net_limit: number; net_used: number; net_limit: number };
  energy: { energy_used: number; energy_limit: number };
  permissions: Record<string, unknown>;
  is_activated: boolean;
}

export interface ChainTokensInfo {
  address: string;
  trc10: Array<{ token_id: string; name: string; balance: string }>;
  trc20: Array<{ contract_address: string; symbol: string; name: string; balance: string; decimals: number }>;
}

export interface ChainSendParams {
  to: string;
  amount: string;
  token_type?: 'TRX' | 'TRC10' | 'TRC20';
  token_id?: string;
  contract_address?: string;
  memo?: string;
}

export interface ChainTxResult {
  success: boolean;
  tx_id: string;
  message?: string;
}

export interface ChainTransactionInfo {
  tx_id: string;
  block_number?: number;
  timestamp?: number;
  contract_type?: string;
  from?: string;
  to?: string;
  amount?: string;
  result?: string;
  fee?: number;
  raw?: Record<string, unknown>;
}

export interface ChainHistoryParams {
  address?: string;
  limit?: number;
  fingerprint?: string;
  only_to?: boolean;
  only_from?: boolean;
}

export interface ChainTransactionList {
  address: string;
  transactions: Array<Record<string, unknown>>;
  fingerprint?: string;
}

export interface ChainStakeParams {
  action: 'freeze' | 'unfreeze';
  amount_trx: number;
  resource?: 'BANDWIDTH' | 'ENERGY';
}

export interface ChainResourceParams {
  action: 'delegate' | 'undelegate' | 'query';
  resource?: 'BANDWIDTH' | 'ENERGY';
  receiver?: string;
  amount_trx?: number;
  lock?: boolean;
}

export interface ChainResourceResult {
  success: boolean;
  tx_id?: string;
  delegations?: Array<Record<string, unknown>>;
  message?: string;
}

export interface ChainSwapParams {
  action: 'estimate' | 'execute';
  from_token: string;
  to_token: string;
  amount: string;
  slippage?: number;
}

export interface ChainSwapResult {
  action: string;
  from_token: string;
  to_token: string;
  amount_in: string;
  expected_out?: string;
  tx_id?: string;
  success: boolean;
  message?: string;
}

export interface ChainSetupMultisigParams {
  cosigner_addresses: string[];
  threshold: number;
  permission_name?: string;
}

export interface ChainCreateMultisigTxParams {
  to: string;
  amount_sun: number;
  permission_id?: number;
}

export interface ChainUnsignedTxResult {
  transaction: Record<string, unknown>;
  tx_id: string;
}

export interface ChainSignMultisigTxParams {
  transaction: Record<string, unknown>;
  use_cosigner?: boolean;
}

export interface ChainSignedTxResult {
  transaction: Record<string, unknown>;
  tx_id: string;
  signature: string;
}

// ── GasFree capability ──────────────────────────────

export interface GasFreeCapability {
  /** Query GasFree account eligibility, supported tokens, and remaining quota */
  getAccount(address?: string): Promise<GasFreeAccountInfo>;
  /** Query GasFree transaction history */
  getTransactions(params: GasFreeTransactionParams): Promise<GasFreeTransactionList>;
  /** Send a GasFree transaction (gas-free TRC20 transfer) */
  send(params: GasFreeSendParams): Promise<GasFreeTxResult>;
}

export interface GasFreeAccountInfo {
  address: string;
  is_eligible: boolean;
  supported_tokens: Array<{
    contract_address: string;
    symbol: string;
    name: string;
    decimals: number;
    max_amount_per_tx: string;
    daily_limit: string;
    daily_used: string;
  }>;
  daily_quota_remaining: number;
  total_tx_count: number;
}

export interface GasFreeTransactionParams {
  address?: string;
  limit?: number;
  offset?: number;
  status?: 'pending' | 'success' | 'failed' | 'all';
}

export interface GasFreeTransactionList {
  address: string;
  total: number;
  transactions: Array<{
    tx_id: string;
    from: string;
    to: string;
    token_address: string;
    token_symbol: string;
    amount: string;
    status: string;
    created_at: string;
    completed_at?: string;
    error?: string;
  }>;
}

export interface GasFreeSendParams {
  to: string;
  amount: string;
  contract_address: string;
}

export interface GasFreeTxResult {
  success: boolean;
  tx_id?: string;
  message: string;
  status: string;
}

// ── Extended On-chain types ─────────────────────────

export interface ChainStakingInfo {
  address: string;
  /** Total frozen TRX for bandwidth (in SUN) */
  frozen_bandwidth_sun: number;
  /** Total frozen TRX for energy (in SUN) */
  frozen_energy_sun: number;
  /** Total frozen TRX in human-readable TRX */
  frozen_bandwidth_trx: string;
  frozen_energy_trx: string;
  /** Total frozen */
  total_frozen_trx: string;
  /** Votes info */
  votes: Array<{ sr_address: string; vote_count: number }>;
  /** Available unfreezing (pending withdrawals) */
  unfreeze_pending: Array<{
    resource: string;
    unfreeze_amount_sun: number;
    unfreeze_expire_time: number;
  }>;
  /** Canwithdraw unfreezing amounts */
  can_withdraw_amount_sun: number;
}

export interface ChainSwapV3Params {
  action: 'estimate' | 'execute';
  from_token: string;
  to_token: string;
  amount: string;
  fee_tier?: number;
  slippage?: number;
  sqrt_price_limit?: string;
}

export interface ChainSwapV3Result {
  action: string;
  from_token: string;
  to_token: string;
  amount_in: string;
  expected_out?: string;
  fee_tier?: number;
  tx_id?: string;
  success: boolean;
  message?: string;
  price_impact?: string;
}

export type EnvironmentMode = 'e2e' | 'prod';
