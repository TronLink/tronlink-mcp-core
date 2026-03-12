import { zodToJsonSchema } from '../utils/zod-to-json-schema.js';
import { schemas, type SchemaName } from '../schemas.js';
import { TOOL_PREFIX } from '../constants.js';
import type { McpResponse } from '../types/responses.js';
import type { ToolHandler } from './batch.js';

// Import all handlers
import { handleLaunch } from './launch.js';
import { handleCleanup } from './cleanup.js';
import { handleGetState } from './state.js';
import {
  handleNavigate,
  handleSwitchToTab,
  handleCloseTab,
  handleWaitForNotification,
} from './navigation.js';
import { handleClick, handleType, handleWaitFor } from './interaction.js';
import { handleScroll } from './scroll.js';
import { handleKeyboard } from './keyboard.js';
import { handleEvaluate } from './evaluate.js';
import { handleScreenshot } from './screenshot.js';
import {
  handleListTestIds,
  handleAccessibilitySnapshot,
  handleDescribeScreen,
} from './discovery-tools.js';
import { handleClipboard } from './clipboard.js';
import {
  handleSeedContract,
  handleSeedContracts,
  handleGetContractAddress,
  handleListContracts,
} from './seeding.js';
import { handleSetContext, handleGetContext } from './context.js';
import {
  handleKnowledgeLast,
  handleKnowledgeSearch,
  handleKnowledgeSummarize,
  handleKnowledgeSessions,
} from './knowledge.js';
import {
  handleMultiSigQueryAuth,
  handleMultiSigSubmitTx,
  handleMultiSigListTx,
  handleMultiSigConnectWs,
  handleMultiSigDisconnectWs,
} from './multisig.js';
import {
  handleGasFreeGetAccount,
  handleGasFreeGetTransactions,
  handleGasFreeSend,
} from './gasfree.js';
import {
  handleChainGetAddress,
  handleChainGetAccount,
  handleChainGetTokens,
  handleChainSend,
  handleChainGetTx,
  handleChainGetHistory,
  handleChainStake,
  handleChainResource,
  handleChainSwap,
  handleChainSetupMultisig,
  handleChainCreateMultisigTx,
  handleChainSignMultisigTx,
  handleChainGetStaking,
  handleChainSwapV3,
} from './on-chain.js';
import { handleRunSteps } from './batch.js';
import { handleListFlows } from './flows.js';
import { runTool } from './run-tool.js';

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  handler: ToolHandler;
}

interface ToolConfig {
  baseName: string;
  description: string;
  schema: SchemaName;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handler: (input: any) => Promise<McpResponse<unknown>>;
  /** Whether to record this tool in knowledge store (default: true) */
  record?: boolean;
}

const toolConfigs: ToolConfig[] = [
  // ── Session lifecycle ──────────────────────────────
  {
    baseName: 'launch',
    description:
      'Launch a Chrome browser with TronLink extension. Supports fixture presets: "default" (unlocked wallet with TRX), "onboarding" (fresh install).',
    schema: 'launch',
    handler: (input) => handleLaunch(input),
  },
  {
    baseName: 'cleanup',
    description: 'Safely close browser and all services (chain, fixtures, mock server).',
    schema: 'cleanup',
    handler: (input) => handleCleanup(input),
  },

  // ── State & discovery ─────────────────────────────
  {
    baseName: 'get_state',
    description:
      'Get TronLink wallet state: current screen, account, network, TRX balance, energy, bandwidth.',
    schema: 'get_state',
    handler: () => handleGetState(),
  },
  {
    baseName: 'describe_screen',
    description:
      'Comprehensive screen description: wallet state + testIds + accessibility tree + optional screenshot.',
    schema: 'describe_screen',
    handler: (input) => handleDescribeScreen(input),
  },
  {
    baseName: 'list_testids',
    description: 'List all data-testid attributes on the current page.',
    schema: 'list_testids',
    handler: () => handleListTestIds(),
  },
  {
    baseName: 'accessibility_snapshot',
    description:
      'Get trimmed accessibility tree with deterministic refs (e1, e2, ...) for element targeting.',
    schema: 'accessibility_snapshot',
    handler: () => handleAccessibilitySnapshot(),
  },

  // ── Navigation ────────────────────────────────────
  {
    baseName: 'navigate',
    description:
      'Navigate to a TronLink screen: home, settings, send, receive, swap, assets, notification, address_book, node_management, dapp_list, or a custom URL.',
    schema: 'navigate',
    handler: (input) => handleNavigate(input),
  },
  {
    baseName: 'switch_to_tab',
    description: 'Switch to a browser tab by role (extension/dapp/notification) or URL pattern.',
    schema: 'switch_to_tab',
    handler: (input) => handleSwitchToTab(input),
  },
  {
    baseName: 'close_tab',
    description: 'Close a browser tab by role or URL pattern.',
    schema: 'close_tab',
    handler: (input) => handleCloseTab(input),
  },
  {
    baseName: 'wait_for_notification',
    description:
      'Wait for TronLink notification popup (transaction confirmation, dApp connection request).',
    schema: 'wait_for_notification',
    handler: (input) => handleWaitForNotification(input),
  },

  // ── Interaction ───────────────────────────────────
  {
    baseName: 'click',
    description:
      'Click an element by a11yRef (e.g. "e5"), testId, or CSS selector.',
    schema: 'click',
    handler: (input) => handleClick(input),
  },
  {
    baseName: 'type',
    description:
      'Type text into an input element. Supports a11yRef, testId, or selector targeting.',
    schema: 'type',
    handler: (input) => handleType(input),
  },
  {
    baseName: 'wait_for',
    description: 'Wait for an element to reach a state (visible/hidden/attached/detached).',
    schema: 'wait_for',
    handler: (input) => handleWaitFor(input),
  },

  {
    baseName: 'scroll',
    description:
      'Scroll the page or a specific element. Supports direction (up/down/left/right) and pixel amount. Can target a scrollable container by a11yRef, testId, or CSS selector.',
    schema: 'scroll',
    handler: (input) => handleScroll(input),
  },
  {
    baseName: 'keyboard',
    description:
      'Send keyboard events. Press keys (e.g. "Enter", "PageDown", "End", "Control+A") or type text character by character (fires real key events, unlike tl_type which uses fill).',
    schema: 'keyboard',
    handler: (input) => handleKeyboard(input),
  },
  {
    baseName: 'evaluate',
    description:
      'Execute JavaScript in the browser page context. Useful for DOM manipulation, scrolling, reading state, or any operation not covered by other tools. Returns the serialized result.',
    schema: 'evaluate',
    handler: (input) => handleEvaluate(input),
  },

  // ── Screenshots ───────────────────────────────────
  {
    baseName: 'screenshot',
    description: 'Take a screenshot of the TronLink extension or dApp page.',
    schema: 'screenshot',
    handler: (input) => handleScreenshot(input),
  },

  // ── Clipboard ─────────────────────────────────────
  {
    baseName: 'clipboard',
    description: 'Read or write the browser clipboard (useful for copying addresses, mnemonics).',
    schema: 'clipboard',
    handler: (input) => handleClipboard(input),
  },

  // ── Contract seeding (e2e only) ───────────────────
  {
    baseName: 'seed_contract',
    description:
      'Deploy a smart contract: trc20, trc721, trc1155, trc10, multisig, staking, energy_rental. E2E only.',
    schema: 'seed_contract',
    handler: (input) => handleSeedContract(input),
  },
  {
    baseName: 'seed_contracts',
    description: 'Deploy multiple smart contracts in sequence. E2E only.',
    schema: 'seed_contracts',
    handler: (input) => handleSeedContracts(input),
  },
  {
    baseName: 'get_contract_address',
    description: 'Get the address of a previously deployed contract by name.',
    schema: 'get_contract_address',
    handler: (input) => handleGetContractAddress(input),
  },
  {
    baseName: 'list_contracts',
    description: 'List all deployed contracts with addresses.',
    schema: 'list_contracts',
    handler: () => handleListContracts(),
  },

  // ── Context ───────────────────────────────────────
  {
    baseName: 'set_context',
    description:
      'Switch workflow context between e2e (testing with local chain) and prod (real networks).',
    schema: 'set_context',
    handler: (input) => handleSetContext(input),
  },
  {
    baseName: 'get_context',
    description: 'Get current context, capabilities, and session info.',
    schema: 'get_context',
    handler: () => handleGetContext(),
  },

  // ── Knowledge store ───────────────────────────────
  {
    baseName: 'knowledge_last',
    description: 'Get the last N tool steps from current or all sessions.',
    schema: 'knowledge_last',
    handler: (input) => handleKnowledgeLast(input),
    record: false,
  },
  {
    baseName: 'knowledge_search',
    description: 'Search step history by tool name, screen, testId, or a11y name.',
    schema: 'knowledge_search',
    handler: (input) => handleKnowledgeSearch(input),
    record: false,
  },
  {
    baseName: 'knowledge_summarize',
    description: 'Generate a reusable recipe summary of a session.',
    schema: 'knowledge_summarize',
    handler: (input) => handleKnowledgeSummarize(input),
    record: false,
  },
  {
    baseName: 'knowledge_sessions',
    description: 'List recent sessions with metadata and step counts.',
    schema: 'knowledge_sessions',
    handler: (input) => handleKnowledgeSessions(input),
    record: false,
  },

  // ── MultiSig ────────────────────────────────────────
  {
    baseName: 'multisig_query_auth',
    description:
      'Query multisig permissions for a TRON address: which addresses it controls and active permission details (threshold, weight, operations).',
    schema: 'multisig_query_auth',
    handler: (input) => handleMultiSigQueryAuth(input),
  },
  {
    baseName: 'multisig_submit_tx',
    description:
      'Submit a signed multisig transaction to the TRON multisig service. The service collects signatures and broadcasts when threshold is met.',
    schema: 'multisig_submit_tx',
    handler: (input) => handleMultiSigSubmitTx(input),
  },
  {
    baseName: 'multisig_list_tx',
    description:
      'Query multisig transaction list: pending/success/failed. Shows signature progress, threshold, current weight for each transaction.',
    schema: 'multisig_list_tx',
    handler: (input) => handleMultiSigListTx(input),
  },
  {
    baseName: 'multisig_connect_ws',
    description:
      'Connect WebSocket to receive real-time pending multisig transaction notifications for an address.',
    schema: 'multisig_connect_ws',
    handler: (input) => handleMultiSigConnectWs(input),
  },
  {
    baseName: 'multisig_disconnect_ws',
    description: 'Disconnect the multisig WebSocket listener.',
    schema: 'multisig_disconnect_ws',
    handler: () => handleMultiSigDisconnectWs(),
  },

  // ── Flow recipes ─────────────────────────────────
  {
    baseName: 'list_flows',
    description:
      'List available flow recipes (common multi-step workflows like import_wallet, switch_network, transfer_trx). Call with id to get full step details for a specific flow. Use the returned steps with tl_run_steps after substituting {{param}} placeholders.',
    schema: 'list_flows',
    handler: (input) => handleListFlows(input),
    record: false,
  },

  // ── Batch execution ───────────────────────────────
  {
    baseName: 'run_steps',
    description:
      'Execute multiple tool steps in sequence. Useful for complex multi-step flows.',
    schema: 'run_steps',
    handler: (input) => handleRunSteps(input),
    record: false,
  },

  // ── GasFree ────────────────────────────────────────
  {
    baseName: 'gasfree_get_account',
    description:
      'Query GasFree account eligibility, supported tokens, and remaining daily quota for gas-free TRC20 transfers.',
    schema: 'gasfree_get_account',
    handler: (input) => handleGasFreeGetAccount(input),
  },
  {
    baseName: 'gasfree_get_transactions',
    description:
      'Query GasFree transaction history: pending, completed, or failed gas-free transfers.',
    schema: 'gasfree_get_transactions',
    handler: (input) => handleGasFreeGetTransactions(input),
  },
  {
    baseName: 'gasfree_send',
    description:
      'Send a GasFree TRC20 transfer (no gas fee). Pre-checks: account eligibility, token support, daily quota, and token balance.',
    schema: 'gasfree_send',
    handler: (input) => handleGasFreeSend(input),
  },

  // ── On-chain (direct API mode) ───────────────────
  {
    baseName: 'chain_get_address',
    description:
      'Get the TRON address derived from the configured private key (base58 + hex).',
    schema: 'chain_get_address',
    handler: () => handleChainGetAddress({}),
  },
  {
    baseName: 'chain_get_account',
    description:
      'Query TRON account: TRX balance, bandwidth, energy, permissions, activation status.',
    schema: 'chain_get_account',
    handler: (input) => handleChainGetAccount(input),
  },
  {
    baseName: 'chain_get_tokens',
    description:
      'Query TRC10 and TRC20 token balances for an address.',
    schema: 'chain_get_tokens',
    handler: (input) => handleChainGetTokens(input),
  },
  {
    baseName: 'chain_send',
    description:
      'Send TRX, TRC10 or TRC20 tokens to an address. Signs and broadcasts the transaction.',
    schema: 'chain_send',
    handler: (input) => handleChainSend(input),
  },
  {
    baseName: 'chain_get_tx',
    description:
      'Get transaction details by transaction ID (hash).',
    schema: 'chain_get_tx',
    handler: (input) => handleChainGetTx(input),
  },
  {
    baseName: 'chain_get_history',
    description:
      'Query transaction history for an address with pagination.',
    schema: 'chain_get_history',
    handler: (input) => handleChainGetHistory(input),
  },
  {
    baseName: 'chain_stake',
    description:
      'Freeze or unfreeze TRX for bandwidth or energy (Stake 2.0).',
    schema: 'chain_stake',
    handler: (input) => handleChainStake(input),
  },
  {
    baseName: 'chain_resource',
    description:
      'Delegate, undelegate, or query resource delegations (bandwidth/energy).',
    schema: 'chain_resource',
    handler: (input) => handleChainResource(input),
  },
  {
    baseName: 'chain_swap',
    description:
      'Estimate or execute a token swap via SunSwap V2 router.',
    schema: 'chain_swap',
    handler: (input) => handleChainSwap(input),
  },
  {
    baseName: 'chain_setup_multisig',
    description:
      'Configure multisig permissions on the account (accountPermissionUpdate, costs 100 TRX).',
    schema: 'chain_setup_multisig',
    handler: (input) => handleChainSetupMultisig(input),
  },
  {
    baseName: 'chain_create_multisig_tx',
    description:
      'Create an unsigned multisig TRX transfer transaction with a specific permission ID.',
    schema: 'chain_create_multisig_tx',
    handler: (input) => handleChainCreateMultisigTx(input),
  },
  {
    baseName: 'chain_sign_multisig_tx',
    description:
      'Sign a multisig transaction with the owner or co-signer key. Accumulates signatures.',
    schema: 'chain_sign_multisig_tx',
    handler: (input) => handleChainSignMultisigTx(input),
  },
  {
    baseName: 'chain_get_staking',
    description:
      'Query TRX staking info: frozen amounts for bandwidth/energy, votes, pending unfreezing, withdrawable amounts.',
    schema: 'chain_get_staking',
    handler: (input) => handleChainGetStaking(input),
  },
  {
    baseName: 'chain_swap_v3',
    description:
      'Estimate or execute a token swap via SunSwap V3 (concentrated liquidity). Pre-checks balance before execution. Supports fee tier selection.',
    schema: 'chain_swap_v3',
    handler: (input) => handleChainSwapV3(input),
  },
];

/**
 * Get all tool definitions for MCP registration.
 */
export function getToolDefinitions(): ToolDefinition[] {
  return toolConfigs.map((config) => {
    const name = `${TOOL_PREFIX}_${config.baseName}`;
    const schema = schemas[config.schema];
    const inputSchema = zodToJsonSchema(schema);

    return {
      name,
      description: config.description,
      inputSchema,
      handler: async (input: Record<string, unknown>) => {
        return runTool(
          name,
          input,
          () => config.handler(input) as Promise<McpResponse<unknown>>,
          { record: config.record },
        );
      },
    };
  });
}

/**
 * Build a map of tool handlers for batch execution and server routing.
 */
export function buildToolHandlersRecord(): Map<string, ToolHandler> {
  const map = new Map<string, ToolHandler>();

  for (const def of getToolDefinitions()) {
    map.set(def.name, def.handler);
    // Also register without prefix
    const baseName = def.name.replace(`${TOOL_PREFIX}_`, '');
    map.set(baseName, def.handler);
  }

  return map;
}

/**
 * Get handler for a specific tool.
 */
export function getToolHandler(toolName: string): ToolHandler | undefined {
  const handlers = buildToolHandlersRecord();
  return handlers.get(toolName);
}

export function getToolPrefix(): string {
  return TOOL_PREFIX;
}
