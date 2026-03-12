// ── MCP Server ──────────────────────────────────────
export { createMcpServer } from './mcp-server/server.js';
export type { McpServer, McpServerConfig } from './mcp-server/server.js';

// ── Session Manager ─────────────────────────────────
export {
  getSessionManager,
  hasSessionManager,
  setSessionManager,
} from './mcp-server/session-manager.js';
export type { ISessionManager } from './mcp-server/session-manager.js';

// ── Knowledge Store ─────────────────────────────────
export {
  getKnowledgeStore,
  KnowledgeStore,
  setKnowledgeStore,
} from './mcp-server/knowledge-store.js';

// ── Flows ──────────────────────────────────────────
export {
  FlowRegistry,
  getFlowRegistry,
  setFlowRegistry,
} from './flows/index.js';

// ── Tools ───────────────────────────────────────────
export {
  buildToolHandlersRecord,
  getToolDefinitions,
  getToolHandler,
  getToolPrefix,
} from './mcp-server/tools/definitions.js';
export type { ToolDefinition } from './mcp-server/tools/definitions.js';
export type { ToolHandler } from './mcp-server/tools/batch.js';

// ── Discovery ───────────────────────────────────────
export {
  collectTestIds,
  collectTrimmedA11ySnapshot,
  waitForTarget,
} from './mcp-server/discovery.js';

// ── Launcher Utilities ──────────────────────────────
export {
  isLoginScreen,
  isOnboardingScreen,
  resolveExtensionId,
  waitForExtensionReady,
} from './launcher/index.js';

// ── Response Utilities ──────────────────────────────
export {
  createErrorResponse,
  createSuccessResponse,
} from './mcp-server/utils/response.js';
export { extractErrorMessage } from './mcp-server/utils/errors.js';
export { getTargetLabel, validateTargetSelection } from './mcp-server/utils/targets.js';

// ── Constants ───────────────────────────────────────
export {
  KNOWLEDGE_DIR,
  LIMITS,
  SCREENSHOT_DIR,
  SCREENS,
  TIMEOUTS,
  TOOL_PREFIX,
  TRONLINK_URLS,
} from './mcp-server/constants.js';

// ── Schemas ─────────────────────────────────────────
export { schemas } from './mcp-server/schemas.js';

// ── Types ───────────────────────────────────────────
export type {
  // Responses
  ErrorDetails,
  ErrorResponse,
  McpResponse,
  ResponseMeta,
  SuccessResponse,
  // Session
  ScreenshotResult,
  SessionLaunchInput,
  SessionLaunchResult,
  SessionMetadata,
  SessionScreenshotOptions,
  SessionState,
  TabRole,
  TrackedPage,
  // Errors
  ErrorCode,
  // Discovery
  A11yNodeTrimmed,
  IncludedRole,
  RawA11yNode,
  TestIdItem,
  // Step records
  RecordStepParams,
  StepRecord,
  StepRecordArtifacts,
  StepRecordObservation,
  StepRecordOutcome,
  StepRecordTiming,
  StepRecordTool,
  // Knowledge
  PriorKnowledgeAvoid,
  PriorKnowledgeContext,
  PriorKnowledgeQuery,
  PriorKnowledgeRelatedSession,
  PriorKnowledgeSimilarStep,
  PriorKnowledgeSuggestedAction,
  PriorKnowledgeTarget,
  PriorKnowledgeV1,
  // Flows
  FlowRecipe,
  FlowStepTemplate,
  FlowParam,
  FlowSummary,
  ListFlowsInput,
  ListFlowsResult,
  GetFlowResult,
  // Tool inputs
  BuildInput,
  CleanupInput,
  ClickInput,
  ClipboardInput,
  CloseTabInput,
  DescribeScreenInput,
  GetContractAddressInput,
  KnowledgeLastInput,
  KnowledgeSearchInput,
  KnowledgeSessionsInput,
  KnowledgeSummarizeInput,
  LaunchInput,
  MultiSigConnectWsInput,
  MultiSigListTxInput,
  MultiSigQueryAuthInput,
  MultiSigSubmitTxInput,
  NavigateInput,
  RunStepsInput,
  ScreenshotInput,
  SeedContractInput,
  SeedContractsInput,
  SetContextInput,
  SwitchTabInput,
  TargetSelection,
  TypeInput,
  WaitForInput,
  WaitForNotificationInput,
  // Tool outputs
  A11ySnapshotResult,
  BuildToolResult,
  ClickResult,
  ClipboardResult,
  CloseTabResult,
  ContextResult,
  DescribeScreenResult,
  GetContractAddressResult,
  GetStateResult,
  KnowledgeSessionSummary,
  KnowledgeStepSummary,
  KnowledgeSummarizeResult,
  LaunchResult,
  ListContractsResult,
  ListTestIdsResult,
  MultiSigConnectWsResult,
  MultiSigDisconnectWsResult,
  MultiSigListTxResult,
  MultiSigQueryAuthResult,
  MultiSigSubmitTxResult,
  NavigateResult,
  RunStepsResult,
  ScreenshotToolResult,
  SeedContractResult,
  SeedContractsResult,
  SwitchTabResult,
  TypeResult,
  WaitForNotificationResult,
  WaitForResult,
  // On-chain tool I/O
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
  // GasFree
  GasFreeGetAccountInput,
  GasFreeGetTransactionsInput,
  GasFreeSendInput,
  // Staking
  ChainGetStakingInput,
  // SunSwap V3
  ChainSwapV3Input,
  ChainGetAddressResult,
  ChainGetAccountResult,
  ChainGetTokensResult,
  ChainSendResult,
  ChainGetTxResult,
  ChainGetHistoryResult,
  ChainStakeResult,
  ChainSetupMultisigResult,
  ChainCreateMultisigTxResult,
  ChainSignMultisigTxResult,
  // GasFree
  GasFreeGetAccountResult,
  GasFreeGetTransactionsResult,
  GasFreeSendResult,
  // Staking
  ChainGetStakingResult,
} from './mcp-server/types/index.js';

export { ErrorCodes } from './mcp-server/types/errors.js';

// ── Capabilities ────────────────────────────────────
export type {
  BuildCapability,
  BuildOptions,
  BuildResult,
  ChainCapability,
  ContractDeployment,
  ContractInfo,
  ContractSeedingCapability,
  DeployOptions,
  EnvironmentMode,
  FixtureCapability,
  MockServerCapability,
  MultiSigAddressAuth,
  MultiSigAuthResult,
  MultiSigCapability,
  MultiSigListParams,
  MultiSigListResult,
  MultiSigPermission,
  MultiSigSignatureProgress,
  MultiSigSubmitParams,
  MultiSigSubmitResult,
  MultiSigTransaction,
  MultiSigTransactionContract,
  MultiSigTransactionDetail,
  MultiSigTransactionRawData,
  SmartContractName,
  StateOptions,
  StateSnapshot,
  StateSnapshotCapability,
  TestAccount,
  WalletAccountState,
  WalletState,
  // On-chain
  OnChainCapability,
  ChainAccountInfo,
  ChainTokensInfo,
  ChainSendParams,
  ChainTxResult,
  ChainTransactionInfo,
  ChainHistoryParams,
  ChainTransactionList,
  ChainStakeParams,
  ChainResourceParams,
  ChainResourceResult,
  ChainSwapParams,
  ChainSwapResult,
  ChainSetupMultisigParams,
  ChainCreateMultisigTxParams,
  ChainUnsignedTxResult,
  ChainSignMultisigTxParams,
  ChainSignedTxResult,
  // GasFree
  GasFreeCapability,
  GasFreeAccountInfo,
  GasFreeTransactionParams,
  GasFreeTransactionList,
  GasFreeSendParams,
  GasFreeTxResult,
  // Extended on-chain
  ChainStakingInfo,
  ChainSwapV3Params,
  ChainSwapV3Result,
} from './capabilities/index.js';

export type {
  BaseEnvironmentConfig,
  E2EEnvironmentConfig,
  EnvironmentConfig,
  ProdEnvironmentConfig,
  WorkflowContext,
} from './capabilities/context.js';

// ── Utils ───────────────────────────────────────────
export {
  generateFilesafeTimestamp,
  generateSessionId,
} from './utils/index.js';
