/** Prefix for all TronLink MCP tools */
export const TOOL_PREFIX = 'tl';

/** Default timeouts */
export const TIMEOUTS = {
  /** Default element wait timeout */
  ELEMENT_WAIT: 10_000,
  /** Default navigation timeout */
  NAVIGATION: 30_000,
  /** Default notification popup timeout */
  NOTIFICATION: 30_000,
  /** Default screenshot timeout */
  SCREENSHOT: 10_000,
  /** Default launch timeout */
  LAUNCH: 60_000,
  /** Default cleanup timeout */
  CLEANUP: 15_000,
} as const;

/** Limits */
export const LIMITS = {
  /** Max test IDs to collect */
  MAX_TEST_IDS: 200,
  /** Max a11y tree depth */
  MAX_A11Y_DEPTH: 10,
  /** Max knowledge steps to return */
  MAX_KNOWLEDGE_STEPS: 50,
  /** Max sessions to list */
  MAX_KNOWLEDGE_SESSIONS: 20,
  /** Max batch steps */
  MAX_BATCH_STEPS: 20,
  /** Text preview max length */
  TEXT_PREVIEW_LENGTH: 80,
} as const;

/** TronLink extension URLs */
export const TRONLINK_URLS = {
  POPUP_HOME: '#/home',
  POPUP_SETTINGS: '#/settings',
  POPUP_SEND: '#/transfer/step1',
  POPUP_RECEIVE: '#/receive',
  POPUP_ASSETS: '#/assets_management/my_assets',
  POPUP_ADDRESS_BOOK: '#/address_book',
  POPUP_NODE_MANAGEMENT: '#/node_management',
  POPUP_DAPP_LIST: '#/dapp_list',
  POPUP_LOGIN: '#/login',
  POPUP_SIGN: '#/sign',
  POPUP_BROADCAST: '#/broadcast',
  POPUP_CREATE_WALLET: '#/create_wallet',
  POPUP_IMPORT_WALLET: '#/import_wallet',
} as const;

/** Known TronLink screens */
export const SCREENS = {
  HOME: 'home',
  LOGIN: 'login',
  SETTINGS: 'settings',
  SEND: 'send',
  RECEIVE: 'receive',
  SIGN: 'sign',
  BROADCAST: 'broadcast',
  ASSETS: 'assets',
  ADDRESS_BOOK: 'address_book',
  NODE_MANAGEMENT: 'node_management',
  DAPP_LIST: 'dapp_list',
  CREATE_WALLET: 'create_wallet',
  IMPORT_WALLET: 'import_wallet',
  ONBOARDING: 'onboarding',
  UNKNOWN: 'unknown',
} as const;

/** Knowledge store directory */
export const KNOWLEDGE_DIR = 'test-artifacts/llm-knowledge';

/** Screenshot directory */
export const SCREENSHOT_DIR = 'test-artifacts/screenshots';
