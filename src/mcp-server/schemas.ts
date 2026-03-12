import { z } from 'zod';

/**
 * Zod schemas for all TronLink MCP tool inputs.
 */

const targetSelectionSchema = {
  a11yRef: z
    .string()
    .optional()
    .describe('Accessibility reference (e.g. "e1", "e2") from a11y snapshot'),
  testId: z.string().optional().describe('data-testid attribute value'),
  selector: z.string().optional().describe('CSS selector'),
};

export const schemas = {
  build: z.object({
    target: z
      .string()
      .optional()
      .describe('Build target: "chrome" or "firefox" (default: chrome)'),
    mode: z
      .string()
      .optional()
      .describe('Build mode: "development" or "production" (default: development)'),
  }),

  launch: z.object({
    fixture: z
      .string()
      .optional()
      .describe(
        'Wallet fixture preset: "default" (unlocked, TRX balance), "onboarding" (fresh install), or custom name',
      ),
    fixtureData: z
      .record(z.unknown())
      .optional()
      .describe('Custom fixture data override'),
    startChain: z
      .boolean()
      .optional()
      .describe('Start local TRON chain node'),
    headless: z
      .boolean()
      .optional()
      .describe('Run browser in headless mode (default: false for visual observation)'),
    extensionPath: z
      .string()
      .optional()
      .describe('Override extension build path'),
  }),

  cleanup: z.object({
    force: z
      .boolean()
      .optional()
      .describe('Force cleanup even if session appears inactive'),
  }),

  get_state: z.object({}),

  navigate: z.object({
    target: z
      .enum([
        'home',
        'settings',
        'send',
        'receive',
        'swap',
        'notification',
        'assets',
        'address_book',
        'node_management',
        'dapp_list',
        'url',
      ])
      .describe('Target screen to navigate to'),
    url: z
      .string()
      .optional()
      .describe('URL to navigate to (required when target is "url")'),
  }),

  click: z.object({
    ...targetSelectionSchema,
    timeout: z
      .number()
      .optional()
      .describe('Timeout in ms (default: 10000)'),
    force: z
      .boolean()
      .optional()
      .describe('Force click even if element is obscured'),
  }),

  type: z.object({
    ...targetSelectionSchema,
    text: z.string().describe('Text to type'),
    clear: z
      .boolean()
      .optional()
      .describe('Clear existing text before typing (default: true)'),
    timeout: z
      .number()
      .optional()
      .describe('Timeout in ms (default: 10000)'),
  }),

  wait_for: z.object({
    ...targetSelectionSchema,
    state: z
      .enum(['visible', 'hidden', 'attached', 'detached'])
      .optional()
      .describe('State to wait for (default: visible)'),
    timeout: z
      .number()
      .optional()
      .describe('Timeout in ms (default: 10000)'),
  }),

  screenshot: z.object({
    target: z
      .enum(['extension', 'dapp', 'active'])
      .optional()
      .describe('Which page to screenshot (default: active)'),
    fullPage: z
      .boolean()
      .optional()
      .describe('Capture full page (default: false)'),
  }),

  describe_screen: z.object({
    includeScreenshot: z
      .boolean()
      .optional()
      .describe('Include a screenshot (default: false)'),
    includeA11y: z
      .boolean()
      .optional()
      .describe('Include accessibility tree (default: true)'),
    includeTestIds: z
      .boolean()
      .optional()
      .describe('Include test IDs (default: true)'),
  }),

  list_testids: z.object({}),

  accessibility_snapshot: z.object({}),

  switch_to_tab: z.object({
    role: z
      .enum(['extension', 'dapp', 'notification'])
      .optional()
      .describe('Role of the tab to switch to'),
    urlPattern: z
      .string()
      .optional()
      .describe('URL pattern to match'),
  }),

  close_tab: z.object({
    role: z
      .enum(['extension', 'dapp', 'notification'])
      .optional()
      .describe('Role of the tab to close'),
    urlPattern: z
      .string()
      .optional()
      .describe('URL pattern to match'),
  }),

  wait_for_notification: z.object({
    timeout: z
      .number()
      .optional()
      .describe('Timeout in ms (default: 30000)'),
  }),

  clipboard: z.object({
    operation: z
      .enum(['read', 'write'])
      .describe('Clipboard operation'),
    text: z
      .string()
      .optional()
      .describe('Text to write (required for write operation)'),
  }),

  seed_contract: z.object({
    name: z
      .enum(['trc20', 'trc721', 'trc1155', 'trc10', 'multisig', 'staking', 'energy_rental'])
      .describe('Contract type to deploy'),
    deployer: z
      .string()
      .optional()
      .describe('Deployer address or private key'),
    feeLimit: z
      .number()
      .optional()
      .describe('Fee limit in SUN (default: 1000000000)'),
  }),

  seed_contracts: z.object({
    names: z
      .array(
        z.enum([
          'trc20',
          'trc721',
          'trc1155',
          'trc10',
          'multisig',
          'staking',
          'energy_rental',
        ]),
      )
      .describe('Contract types to deploy'),
    deployer: z
      .string()
      .optional()
      .describe('Deployer address or private key'),
  }),

  get_contract_address: z.object({
    name: z.string().describe('Contract name'),
  }),

  list_contracts: z.object({}),

  set_context: z.object({
    context: z
      .enum(['e2e', 'prod'])
      .describe('Context to switch to'),
    options: z
      .record(z.unknown())
      .optional()
      .describe('Additional context options'),
  }),

  get_context: z.object({}),

  knowledge_last: z.object({
    n: z
      .number()
      .optional()
      .describe('Number of steps to retrieve (default: 10)'),
    scope: z
      .enum(['session', 'global'])
      .optional()
      .describe('Scope: current session or all sessions (default: session)'),
  }),

  knowledge_search: z.object({
    query: z.string().describe('Search query (tool name, screen, testId, a11y name)'),
    scope: z
      .enum(['session', 'global'])
      .optional()
      .describe('Scope (default: session)'),
    limit: z
      .number()
      .optional()
      .describe('Max results (default: 20)'),
  }),

  knowledge_summarize: z.object({
    sessionId: z
      .string()
      .optional()
      .describe('Session ID to summarize (default: current session)'),
  }),

  knowledge_sessions: z.object({
    limit: z
      .number()
      .optional()
      .describe('Max sessions to list (default: 10)'),
  }),

  // ── MultiSig ───────────────────────────────────────
  multisig_query_auth: z.object({
    address: z
      .string()
      .describe('TRON address to query multisig permissions for (T-prefix, 34 chars)'),
  }),

  multisig_submit_tx: z.object({
    address: z
      .string()
      .describe('Signer address submitting this transaction'),
    function_selector: z
      .string()
      .optional()
      .describe('Contract function selector (e.g. "transfer(address,uint256)")'),
    expire_time: z
      .number()
      .optional()
      .describe('Expiration timestamp in ms (default: 24 hours from now)'),
    transaction: z
      .object({
        raw_data: z.object({
          ref_block_bytes: z.string(),
          ref_block_hash: z.string(),
          expiration: z.number(),
          contract: z.array(z.object({
            type: z.string(),
            parameter: z.object({
              value: z.record(z.unknown()),
              type_url: z.string(),
            }),
            Permission_id: z.number().optional(),
          })),
          timestamp: z.number(),
          fee_limit: z.number().optional().nullable(),
        }),
        signature: z.array(z.string()).optional(),
      })
      .describe('Signed transaction object with raw_data and signatures'),
  }),

  multisig_list_tx: z.object({
    address: z
      .string()
      .describe('TRON address to query transaction list for'),
    start: z
      .number()
      .optional()
      .describe('Pagination start index (default: 0)'),
    limit: z
      .number()
      .optional()
      .describe('Page size, max 100 (default: 20)'),
    is_sign: z
      .boolean()
      .optional()
      .describe('Filter: true = signed by me, false = unsigned (default: false)'),
    state: z
      .number()
      .optional()
      .describe('Transaction state: 0=processing, 1=success, 2=failure, 255=all (default: 255)'),
  }),

  multisig_connect_ws: z.object({
    address: z
      .string()
      .describe('TRON address to subscribe to pending multisig transactions'),
  }),

  multisig_disconnect_ws: z.object({}),

  scroll: z.object({
    ...targetSelectionSchema,
    direction: z
      .enum(['up', 'down', 'left', 'right'])
      .optional()
      .describe('Scroll direction (default: down)'),
    amount: z
      .number()
      .optional()
      .describe('Scroll amount in pixels (default: 500)'),
    timeout: z
      .number()
      .optional()
      .describe('Timeout in ms (default: 10000)'),
  }),

  keyboard: z.object({
    key: z
      .string()
      .optional()
      .describe('Key or key combination to press (e.g. "Enter", "Control+A", "PageDown", "End")'),
    text: z
      .string()
      .optional()
      .describe('Text to type via keyboard events (character by character, fires key events unlike tl_type)'),
    delay: z
      .number()
      .optional()
      .describe('Delay between keystrokes in ms (default: 0)'),
  }),

  evaluate: z.object({
    script: z
      .string()
      .describe('JavaScript expression to evaluate in page context. Return value will be serialized.'),
    timeout: z
      .number()
      .optional()
      .describe('Timeout in ms (default: 30000)'),
  }),

  list_flows: z.object({
    id: z
      .string()
      .optional()
      .describe(
        'Flow recipe ID to get full details (e.g. "import_wallet", "switch_network", "transfer_trx"). Omit to list all flows.',
      ),
    tag: z
      .string()
      .optional()
      .describe('Filter flows by tag (e.g. "wallet", "transfer", "network")'),
    context: z
      .enum(['e2e', 'prod'])
      .optional()
      .describe('Filter flows by context'),
  }),

  run_steps: z.object({
    steps: z
      .array(
        z.object({
          tool: z.string().describe('Tool name (without prefix)'),
          input: z.record(z.unknown()).describe('Tool input'),
        }),
      )
      .describe('Steps to execute in sequence'),
    stopOnError: z
      .boolean()
      .optional()
      .describe('Stop on first error (default: true)'),
  }),
  // ── On-chain ────────────────────────────────────────
  chain_get_address: z.object({}),

  chain_get_account: z.object({
    address: z.string().optional().describe('TRON address to query (default: configured wallet)'),
  }),

  chain_get_tokens: z.object({
    address: z.string().optional().describe('TRON address to query tokens for (default: configured wallet)'),
  }),

  chain_send: z.object({
    to: z.string().describe('Recipient TRON address (T-prefix, 34 chars)'),
    amount: z.string().describe('Amount to send (e.g. "1.5" for TRX, or token amount string)'),
    token_type: z.enum(['TRX', 'TRC10', 'TRC20']).optional().describe('Token type (default: TRX)'),
    token_id: z.string().optional().describe('TRC10 token ID (required for TRC10)'),
    contract_address: z.string().optional().describe('TRC20 contract address (required for TRC20)'),
    memo: z.string().optional().describe('Transaction memo'),
  }),

  chain_get_tx: z.object({
    tx_id: z.string().describe('Transaction hash (64 hex chars)'),
  }),

  chain_get_history: z.object({
    address: z.string().optional().describe('TRON address (default: configured wallet)'),
    limit: z.number().optional().describe('Max transactions to return (default: 20)'),
    fingerprint: z.string().optional().describe('Pagination cursor from previous response'),
    only_to: z.boolean().optional().describe('Only show incoming transactions'),
    only_from: z.boolean().optional().describe('Only show outgoing transactions'),
  }),

  chain_stake: z.object({
    action: z.enum(['freeze', 'unfreeze']).describe('Stake action'),
    amount_trx: z.number().describe('Amount of TRX to freeze/unfreeze'),
    resource: z.enum(['BANDWIDTH', 'ENERGY']).optional().describe('Resource type (default: BANDWIDTH)'),
  }),

  chain_resource: z.object({
    action: z.enum(['delegate', 'undelegate', 'query']).describe('Resource action'),
    resource: z.enum(['BANDWIDTH', 'ENERGY']).optional().describe('Resource type'),
    receiver: z.string().optional().describe('Receiver address (required for delegate/undelegate)'),
    amount_trx: z.number().optional().describe('Amount of TRX resource to delegate/undelegate'),
    lock: z.boolean().optional().describe('Lock delegation (cannot be undelegated during lock period)'),
  }),

  chain_swap: z.object({
    action: z.enum(['estimate', 'execute']).describe('Swap action: estimate (quote only) or execute (sign & broadcast)'),
    from_token: z.string().describe('Source token address or "TRX" for native TRX'),
    to_token: z.string().describe('Target token address or "TRX" for native TRX'),
    amount: z.string().describe('Input amount in token units'),
    slippage: z.number().optional().describe('Slippage tolerance percentage (default: 1.0)'),
  }),

  chain_setup_multisig: z.object({
    cosigner_addresses: z.array(z.string()).describe('Co-signer TRON addresses to add'),
    threshold: z.number().describe('Required signature weight threshold for active permission'),
    permission_name: z.string().optional().describe('Permission name (default: "active0")'),
  }),

  chain_create_multisig_tx: z.object({
    to: z.string().describe('Recipient TRON address'),
    amount_sun: z.number().describe('Amount in SUN (1 TRX = 1,000,000 SUN)'),
    permission_id: z.number().optional().describe('Permission ID to use (default: 2 = first active permission)'),
  }),

  chain_sign_multisig_tx: z.object({
    transaction: z.record(z.unknown()).describe('Unsigned or partially signed transaction object (from chain_create_multisig_tx)'),
    use_cosigner: z.boolean().optional().describe('Sign with co-signer key instead of owner key (default: false)'),
  }),
  // ── GasFree ──────────────────────────────────────────
  gasfree_get_account: z.object({
    address: z.string().optional().describe('TRON address to query GasFree eligibility (default: configured wallet)'),
  }),

  gasfree_get_transactions: z.object({
    address: z.string().optional().describe('TRON address (default: configured wallet)'),
    limit: z.number().optional().describe('Max transactions to return (default: 20)'),
    offset: z.number().optional().describe('Pagination offset (default: 0)'),
    status: z.enum(['pending', 'success', 'failed', 'all']).optional().describe('Filter by status (default: all)'),
  }),

  gasfree_send: z.object({
    to: z.string().describe('Recipient TRON address (T-prefix, 34 chars)'),
    amount: z.string().describe('Token amount to send (in token units, e.g. "10.5")'),
    contract_address: z.string().describe('TRC20 token contract address'),
  }),

  // ── Staking query ────────────────────────────────────
  chain_get_staking: z.object({
    address: z.string().optional().describe('TRON address to query staking info (default: configured wallet)'),
  }),

  // ── SunSwap V3 ──────────────────────────────────────
  chain_swap_v3: z.object({
    action: z.enum(['estimate', 'execute']).describe('Swap action: estimate (quote only) or execute (sign & broadcast)'),
    from_token: z.string().describe('Source token address or "TRX" for native TRX'),
    to_token: z.string().describe('Target token address or "TRX" for native TRX'),
    amount: z.string().describe('Input amount in token units'),
    fee_tier: z.number().optional().describe('Pool fee tier in bps: 500 (0.05%), 3000 (0.3%), 10000 (1%) (default: 3000)'),
    slippage: z.number().optional().describe('Slippage tolerance percentage (default: 0.5)'),
    sqrt_price_limit: z.string().optional().describe('Price limit for partial fills (optional, advanced)'),
  }),
} as const;

export type SchemaName = keyof typeof schemas;
