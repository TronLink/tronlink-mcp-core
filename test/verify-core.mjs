/**
 * tronlink-mcp-core 功能验证脚本
 *
 * 验证内容：
 * 1. 模块导入 & 导出完整性
 * 2. 26 个工具定义（名称、schema、handler）
 * 3. Schema 校验（合法/非法输入）
 * 4. 响应格式化（成功/失败）
 * 5. Knowledge Store（写入/读取/搜索/会话列表/配方摘要）
 * 6. 常量 & URL 映射
 * 7. Target 校验
 * 8. 错误码完整性
 * 9. 屏幕检测
 * 10. MCP Server 创建 & 工具路由
 */

import {
  // MCP Server
  createMcpServer,
  setSessionManager,
  hasSessionManager,
  getSessionManager,
  // Tools
  getToolDefinitions,
  getToolPrefix,
  buildToolHandlersRecord,
  getToolHandler,
  // Knowledge
  KnowledgeStore,
  setKnowledgeStore,
  getKnowledgeStore,
  // Response utils
  createSuccessResponse,
  createErrorResponse,
  extractErrorMessage,
  // Target utils
  validateTargetSelection,
  getTargetLabel,
  // Constants
  TOOL_PREFIX,
  TIMEOUTS,
  LIMITS,
  TRONLINK_URLS,
  SCREENS,
  KNOWLEDGE_DIR,
  SCREENSHOT_DIR,
  // Schemas
  schemas,
  // Error codes
  ErrorCodes,
  // Utils
  generateSessionId,
  generateFilesafeTimestamp,
} from '@tronlink/mcp-core';

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as os from 'node:os';

// ── Test infrastructure ──────────────────────────────

let passed = 0;
let failed = 0;
const failures = [];

function assert(condition, testName) {
  if (condition) {
    passed++;
    console.log(`  ✅ ${testName}`);
  } else {
    failed++;
    failures.push(testName);
    console.log(`  ❌ ${testName}`);
  }
}

function assertEq(actual, expected, testName) {
  if (actual === expected) {
    passed++;
    console.log(`  ✅ ${testName}`);
  } else {
    failed++;
    failures.push(`${testName} (expected: ${expected}, got: ${actual})`);
    console.log(`  ❌ ${testName} (expected: ${expected}, got: ${actual})`);
  }
}

function assertDeepIncludes(arr, item, testName) {
  if (arr.includes(item)) {
    passed++;
    console.log(`  ✅ ${testName}`);
  } else {
    failed++;
    failures.push(testName);
    console.log(`  ❌ ${testName}`);
  }
}

// ══════════════════════════════════════════════════════
// TEST 1: 模块导入 & 导出完整性
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 1: 模块导入 & 导出完整性 ═══');

assert(typeof createMcpServer === 'function', 'createMcpServer 是函数');
assert(typeof setSessionManager === 'function', 'setSessionManager 是函数');
assert(typeof hasSessionManager === 'function', 'hasSessionManager 是函数');
assert(typeof getToolDefinitions === 'function', 'getToolDefinitions 是函数');
assert(typeof getToolPrefix === 'function', 'getToolPrefix 是函数');
assert(typeof buildToolHandlersRecord === 'function', 'buildToolHandlersRecord 是函数');
assert(typeof getToolHandler === 'function', 'getToolHandler 是函数');
assert(typeof KnowledgeStore === 'function', 'KnowledgeStore 是构造函数');
assert(typeof createSuccessResponse === 'function', 'createSuccessResponse 是函数');
assert(typeof createErrorResponse === 'function', 'createErrorResponse 是函数');
assert(typeof extractErrorMessage === 'function', 'extractErrorMessage 是函数');
assert(typeof validateTargetSelection === 'function', 'validateTargetSelection 是函数');
assert(typeof getTargetLabel === 'function', 'getTargetLabel 是函数');
assert(typeof generateSessionId === 'function', 'generateSessionId 是函数');
assert(typeof generateFilesafeTimestamp === 'function', 'generateFilesafeTimestamp 是函数');
assert(typeof schemas === 'object', 'schemas 是对象');
assert(typeof ErrorCodes === 'object', 'ErrorCodes 是对象');

// ══════════════════════════════════════════════════════
// TEST 2: 26 个工具定义
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 2: 工具定义（31 个工具） ═══');

const tools = getToolDefinitions();
assertEq(tools.length, 31, '工具总数 = 31');
assertEq(getToolPrefix(), 'tl', '工具前缀 = tl');

const expectedTools = [
  'tl_launch', 'tl_cleanup',
  'tl_get_state', 'tl_describe_screen', 'tl_list_testids', 'tl_accessibility_snapshot',
  'tl_navigate', 'tl_switch_to_tab', 'tl_close_tab', 'tl_wait_for_notification',
  'tl_click', 'tl_type', 'tl_wait_for',
  'tl_screenshot',
  'tl_clipboard',
  'tl_seed_contract', 'tl_seed_contracts', 'tl_get_contract_address', 'tl_list_contracts',
  'tl_set_context', 'tl_get_context',
  'tl_knowledge_last', 'tl_knowledge_search', 'tl_knowledge_summarize', 'tl_knowledge_sessions',
  'tl_multisig_query_auth', 'tl_multisig_submit_tx', 'tl_multisig_list_tx',
  'tl_multisig_connect_ws', 'tl_multisig_disconnect_ws',
  'tl_run_steps',
];

const toolNames = tools.map(t => t.name);
for (const expected of expectedTools) {
  assertDeepIncludes(toolNames, expected, `工具 ${expected} 已注册`);
}

// Verify each tool has required properties
for (const tool of tools) {
  assert(tool.name && tool.description && tool.inputSchema && tool.handler,
    `${tool.name} 有完整属性 (name/description/inputSchema/handler)`);
}

// ══════════════════════════════════════════════════════
// TEST 3: Handler 注册表
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 3: Handler 注册表 ═══');

const handlers = buildToolHandlersRecord();
assertEq(handlers.size, 62, 'Handler 注册表大小 = 62 (31 带前缀 + 31 不带前缀)');
assert(handlers.has('tl_launch'), 'tl_launch handler 存在');
assert(handlers.has('launch'), 'launch handler（无前缀）存在');
assert(handlers.has('tl_click'), 'tl_click handler 存在');
assert(handlers.has('click'), 'click handler（无前缀）存在');

const launchHandler = getToolHandler('tl_launch');
assert(typeof launchHandler === 'function', 'getToolHandler("tl_launch") 返回函数');

const unknownHandler = getToolHandler('tl_nonexistent');
assertEq(unknownHandler, undefined, 'getToolHandler 未知工具返回 undefined');

// ══════════════════════════════════════════════════════
// TEST 4: Schema 校验
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 4: Schema 校验 ═══');

// 4.1 launch schema
const launchValid = schemas.launch.safeParse({ fixture: 'default', headless: true });
assert(launchValid.success, 'launch schema: 合法输入通过');

const launchEmpty = schemas.launch.safeParse({});
assert(launchEmpty.success, 'launch schema: 空对象通过（所有字段可选）');

// 4.2 navigate schema
const navValid = schemas.navigate.safeParse({ target: 'home' });
assert(navValid.success, 'navigate schema: target=home 通过');

const navInvalid = schemas.navigate.safeParse({ target: 'nonexistent' });
assert(!navInvalid.success, 'navigate schema: 非法 target 拒绝');

const navUrl = schemas.navigate.safeParse({ target: 'url', url: 'https://example.com' });
assert(navUrl.success, 'navigate schema: target=url + url 通过');

// 4.3 click schema
const clickA11y = schemas.click.safeParse({ a11yRef: 'e5' });
assert(clickA11y.success, 'click schema: a11yRef 通过');

const clickTestId = schemas.click.safeParse({ testId: 'send-btn' });
assert(clickTestId.success, 'click schema: testId 通过');

const clickSelector = schemas.click.safeParse({ selector: '.my-button', force: true });
assert(clickSelector.success, 'click schema: selector + force 通过');

// 4.4 type schema
const typeValid = schemas.type.safeParse({ testId: 'input-addr', text: 'TXyz123' });
assert(typeValid.success, 'type schema: testId + text 通过');

const typeMissingText = schemas.type.safeParse({ testId: 'input' });
assert(!typeMissingText.success, 'type schema: 缺少 text 拒绝');

// 4.5 seed_contract schema
const seedValid = schemas.seed_contract.safeParse({ name: 'trc20' });
assert(seedValid.success, 'seed_contract schema: name=trc20 通过');

const seedInvalid = schemas.seed_contract.safeParse({ name: 'erc20' });
assert(!seedInvalid.success, 'seed_contract schema: 非法合约名 erc20 拒绝');

const seedAll = schemas.seed_contracts.safeParse({ names: ['trc20', 'trc721', 'trc1155'] });
assert(seedAll.success, 'seed_contracts schema: 多合约通过');

// 4.6 clipboard schema
const clipWrite = schemas.clipboard.safeParse({ operation: 'write', text: 'hello' });
assert(clipWrite.success, 'clipboard schema: write 通过');

const clipRead = schemas.clipboard.safeParse({ operation: 'read' });
assert(clipRead.success, 'clipboard schema: read 通过');

const clipBad = schemas.clipboard.safeParse({ operation: 'delete' });
assert(!clipBad.success, 'clipboard schema: 非法操作 delete 拒绝');

// 4.7 run_steps schema
const stepsValid = schemas.run_steps.safeParse({
  steps: [
    { tool: 'navigate', input: { target: 'home' } },
    { tool: 'click', input: { testId: 'btn' } },
  ],
  stopOnError: true,
});
assert(stepsValid.success, 'run_steps schema: 多步骤通过');

// 4.8 set_context schema
const ctxE2e = schemas.set_context.safeParse({ context: 'e2e' });
assert(ctxE2e.success, 'set_context schema: context=e2e 通过');

const ctxBad = schemas.set_context.safeParse({ context: 'staging' });
assert(!ctxBad.success, 'set_context schema: 非法 context 拒绝');

// ══════════════════════════════════════════════════════
// TEST 5: 响应格式化
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 5: 响应格式化 ═══');

// 5.1 成功响应
const startTime = Date.now() - 100;
const successResp = createSuccessResponse({ clicked: true, target: 'e5' }, 'tl-123', startTime);
assertEq(successResp.ok, true, '成功响应 ok=true');
assert(successResp.meta.timestamp, '成功响应有 timestamp');
assertEq(successResp.meta.sessionId, 'tl-123', '成功响应 sessionId');
assert(successResp.meta.durationMs >= 100, '成功响应 durationMs >= 100');
assertEq(successResp.result.clicked, true, '成功响应 result.clicked=true');
assertEq(successResp.result.target, 'e5', '成功响应 result.target=e5');

// 5.2 失败响应
const errorResp = createErrorResponse('TL_CLICK_FAILED', 'Element not found', { target: 'e5' }, 'tl-123', startTime);
assertEq(errorResp.ok, false, '失败响应 ok=false');
assertEq(errorResp.error.code, 'TL_CLICK_FAILED', '失败响应 error.code');
assertEq(errorResp.error.message, 'Element not found', '失败响应 error.message');
assertEq(errorResp.error.details.target, 'e5', '失败响应 error.details.target');
assert(errorResp.meta.timestamp, '失败响应有 timestamp');

// 5.3 extractErrorMessage
assertEq(extractErrorMessage(new Error('test error')), 'test error', 'extractErrorMessage(Error)');
assertEq(extractErrorMessage('string error'), 'string error', 'extractErrorMessage(string)');
assertEq(extractErrorMessage(42), 'Unknown error occurred', 'extractErrorMessage(number)');
assertEq(extractErrorMessage(null), 'Unknown error occurred', 'extractErrorMessage(null)');

// ══════════════════════════════════════════════════════
// TEST 6: Knowledge Store
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 6: Knowledge Store ═══');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-knowledge-'));
const store = new KnowledgeStore(tmpDir);

// 6.1 写入会话元数据
const sessionMeta = {
  schemaVersion: 1,
  sessionId: 'tl-test-001',
  createdAt: new Date().toISOString(),
  goal: 'test TRX transfer',
  flowTags: ['send', 'transfer'],
  tags: ['test'],
};
const metaPath = await store.writeSessionMetadata(sessionMeta);
assert(fs.existsSync(metaPath), 'writeSessionMetadata 文件已创建');

const metaContent = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
assertEq(metaContent.sessionId, 'tl-test-001', '会话元数据 sessionId 正确');
assertEq(metaContent.goal, 'test TRX transfer', '会话元数据 goal 正确');

// 6.2 记录步骤
const step1Path = await store.recordStep({
  sessionId: 'tl-test-001',
  context: 'e2e',
  tool: { name: 'tl_navigate', input: { target: 'send' } },
  timing: { startedAt: new Date().toISOString(), completedAt: new Date().toISOString(), durationMs: 150 },
  outcome: { ok: true, resultSummary: 'navigated=true' },
  observation: { screen: 'send', url: 'chrome-extension://abc/popup.html#/transfer/step1' },
  labels: ['navigation'],
});
assert(fs.existsSync(step1Path), 'recordStep step1 文件已创建');

await new Promise(r => setTimeout(r, 10)); // 确保时间戳不同

const step2Path = await store.recordStep({
  sessionId: 'tl-test-001',
  context: 'e2e',
  tool: { name: 'tl_type', input: { testId: 'address-input', text: 'TXyz...' } },
  timing: { startedAt: new Date().toISOString(), completedAt: new Date().toISOString(), durationMs: 80 },
  outcome: { ok: true, resultSummary: 'typed=true' },
  observation: { screen: 'send', url: 'chrome-extension://abc/popup.html#/transfer/step1', testIds: ['address-input', 'amount-input'] },
});
assert(fs.existsSync(step2Path), 'recordStep step2 文件已创建');

await new Promise(r => setTimeout(r, 10));

const step3Path = await store.recordStep({
  sessionId: 'tl-test-001',
  context: 'e2e',
  tool: { name: 'tl_click', input: { testId: 'send-btn' } },
  timing: { startedAt: new Date().toISOString(), completedAt: new Date().toISOString(), durationMs: 200 },
  outcome: { ok: false, errorCode: 'TL_CLICK_FAILED', errorMessage: 'Element not visible' },
  observation: { screen: 'send' },
});
assert(fs.existsSync(step3Path), 'recordStep step3（失败）文件已创建');

// 6.3 getLastSteps
const lastSteps = await store.getLastSteps(10, 'session', 'tl-test-001');
assertEq(lastSteps.length, 3, 'getLastSteps 返回 3 条');
assertEq(lastSteps[0].tool, 'tl_click', 'getLastSteps 第 1 条（最新）是 tl_click');
assertEq(lastSteps[1].tool, 'tl_type', 'getLastSteps 第 2 条是 tl_type');
assertEq(lastSteps[2].tool, 'tl_navigate', 'getLastSteps 第 3 条（最早）是 tl_navigate');

const last1 = await store.getLastSteps(1, 'session', 'tl-test-001');
assertEq(last1.length, 1, 'getLastSteps(1) 返回 1 条');

// 6.4 searchSteps
const searchNav = await store.searchSteps('navigate send', 'session', 'tl-test-001');
assert(searchNav.length > 0, 'searchSteps("navigate send") 有结果');
assert(searchNav.some(s => s.tool === 'tl_navigate'), 'searchSteps 找到 navigate');

const searchClick = await store.searchSteps('click', 'session', 'tl-test-001');
assert(searchClick.some(s => s.tool === 'tl_click'), 'searchSteps("click") 找到 tl_click');

const searchEmpty = await store.searchSteps('nonexistent_xyz_tool', 'session', 'tl-test-001');
assertEq(searchEmpty.length, 0, 'searchSteps 不存在的关键词返回空');

// 6.5 listSessions
const sessions = await store.listSessions();
assertEq(sessions.length, 1, 'listSessions 返回 1 个会话');
assertEq(sessions[0].sessionId, 'tl-test-001', 'listSessions sessionId 正确');
assertEq(sessions[0].goal, 'test TRX transfer', 'listSessions goal 正确');
assertEq(sessions[0].stepCount, 3, 'listSessions stepCount = 3');
assert(sessions[0].flowTags.includes('send'), 'listSessions flowTags 包含 send');

// 6.6 summarizeSessionRecipe
const recipe = await store.summarizeSessionRecipe('tl-test-001');
assertEq(recipe.length, 3, 'summarizeSessionRecipe 返回 3 步');
assertEq(recipe[0].step, 1, 'recipe step 1');
assertEq(recipe[0].action, 'tl_navigate', 'recipe step 1 action');
assertEq(recipe[0].screen, 'send', 'recipe step 1 screen');
assertEq(recipe[2].action, 'tl_click', 'recipe step 3 action');
assert(recipe[2].note?.includes('Failed'), 'recipe step 3 有失败标注');

// 6.7 全局 KnowledgeStore holder
setKnowledgeStore(store);
const globalStore = getKnowledgeStore();
assert(globalStore === store, 'setKnowledgeStore / getKnowledgeStore 一致');

// Cleanup
fs.rmSync(tmpDir, { recursive: true, force: true });

// ══════════════════════════════════════════════════════
// TEST 7: 常量 & URL 映射
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 7: 常量 & URL 映射 ═══');

assertEq(TOOL_PREFIX, 'tl', 'TOOL_PREFIX = tl');
assertEq(TIMEOUTS.ELEMENT_WAIT, 10000, 'TIMEOUTS.ELEMENT_WAIT = 10000');
assertEq(TIMEOUTS.NAVIGATION, 30000, 'TIMEOUTS.NAVIGATION = 30000');
assertEq(TIMEOUTS.NOTIFICATION, 30000, 'TIMEOUTS.NOTIFICATION = 30000');
assertEq(TIMEOUTS.LAUNCH, 60000, 'TIMEOUTS.LAUNCH = 60000');
assertEq(LIMITS.MAX_TEST_IDS, 200, 'LIMITS.MAX_TEST_IDS = 200');
assertEq(LIMITS.MAX_BATCH_STEPS, 20, 'LIMITS.MAX_BATCH_STEPS = 20');

assertEq(TRONLINK_URLS.POPUP_HOME, '#/home', 'POPUP_HOME = #/home');
assertEq(TRONLINK_URLS.POPUP_SEND, '#/transfer/step1', 'POPUP_SEND = #/transfer/step1');
assertEq(TRONLINK_URLS.POPUP_SETTINGS, '#/settings', 'POPUP_SETTINGS = #/settings');
assertEq(TRONLINK_URLS.POPUP_RECEIVE, '#/receive', 'POPUP_RECEIVE = #/receive');
assertEq(TRONLINK_URLS.POPUP_ASSETS, '#/assets_management/my_assets', 'POPUP_ASSETS');
assertEq(TRONLINK_URLS.POPUP_NODE_MANAGEMENT, '#/node_management', 'POPUP_NODE_MANAGEMENT');

assertEq(SCREENS.HOME, 'home', 'SCREENS.HOME = home');
assertEq(SCREENS.LOGIN, 'login', 'SCREENS.LOGIN = login');
assertEq(SCREENS.SEND, 'send', 'SCREENS.SEND = send');
assertEq(SCREENS.SIGN, 'sign', 'SCREENS.SIGN = sign');

assertEq(KNOWLEDGE_DIR, 'test-artifacts/llm-knowledge', 'KNOWLEDGE_DIR');
assertEq(SCREENSHOT_DIR, 'test-artifacts/screenshots', 'SCREENSHOT_DIR');

// ══════════════════════════════════════════════════════
// TEST 8: Target 校验
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 8: Target 校验 ═══');

const v1 = validateTargetSelection({ a11yRef: 'e5' });
assert(v1.valid, 'a11yRef 单独使用有效');
assertEq(v1.type, 'a11yRef', 'type = a11yRef');
assertEq(v1.value, 'e5', 'value = e5');

const v2 = validateTargetSelection({ testId: 'send-btn' });
assert(v2.valid, 'testId 单独使用有效');

const v3 = validateTargetSelection({ selector: '.my-class' });
assert(v3.valid, 'selector 单独使用有效');

const v4 = validateTargetSelection({ a11yRef: 'e1', testId: 'btn' });
assert(!v4.valid, '同时使用两种定位方式拒绝');
assert(v4.error.includes('Only one'), '错误信息包含 Only one');

const v5 = validateTargetSelection({});
assert(!v5.valid, '空目标拒绝');
assert(v5.error.includes('At least one'), '错误信息包含 At least one');

assertEq(getTargetLabel({ a11yRef: 'e5' }), 'a11yRef:e5', 'getTargetLabel a11yRef');
assertEq(getTargetLabel({ testId: 'btn' }), 'testId:btn', 'getTargetLabel testId');
assertEq(getTargetLabel({ selector: '.x' }), 'selector:.x', 'getTargetLabel selector');

// ══════════════════════════════════════════════════════
// TEST 9: 错误码完整性
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 9: 错误码完整性 ═══');

const expectedCodes = [
  'TL_BUILD_FAILED', 'TL_SESSION_ALREADY_RUNNING', 'TL_NO_ACTIVE_SESSION',
  'TL_LAUNCH_FAILED', 'TL_INVALID_INPUT', 'TL_NAVIGATION_FAILED',
  'TL_TARGET_NOT_FOUND', 'TL_CLICK_FAILED', 'TL_TYPE_FAILED',
  'TL_WAIT_TIMEOUT', 'TL_SCREENSHOT_FAILED', 'TL_CAPABILITY_NOT_AVAILABLE',
  'TL_CONTEXT_SWITCH_BLOCKED', 'TL_CONTRACT_DEPLOY_FAILED', 'TL_CONTRACT_NOT_FOUND',
  'TL_KNOWLEDGE_ERROR', 'TL_CLIPBOARD_FAILED', 'TL_BATCH_STEP_FAILED',
  'TL_MULTISIG_QUERY_FAILED', 'TL_MULTISIG_SUBMIT_FAILED', 'TL_MULTISIG_WS_FAILED',
  'TL_INTERNAL_ERROR',
];

for (const code of expectedCodes) {
  assert(ErrorCodes[code] === code, `ErrorCodes.${code} 存在`);
}
assertEq(Object.keys(ErrorCodes).length, 22, '错误码总数 = 22');

// ══════════════════════════════════════════════════════
// TEST 10: Utils
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 10: Utils ═══');

const sid = generateSessionId();
assert(sid.startsWith('tl-'), 'generateSessionId 以 tl- 开头');
assert(/^tl-\d+$/.test(sid), 'generateSessionId 格式: tl-{timestamp}');

const ts = generateFilesafeTimestamp();
assert(!ts.includes(':'), 'generateFilesafeTimestamp 不含冒号');
assert(!ts.includes('.'), 'generateFilesafeTimestamp 不含点号');
assert(ts.includes('T'), 'generateFilesafeTimestamp 含 T 分隔符');

// ══════════════════════════════════════════════════════
// TEST 11: Mock SessionManager + 工具调用
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 11: Mock SessionManager + 工具调用 ═══');

const mockSessionManager = {
  _active: false,
  _sessionId: undefined,
  _mode: 'prod',
  _refMap: new Map(),

  hasActiveSession() { return this._active; },
  getSessionId() { return this._sessionId; },
  getSessionState() { return undefined; },
  getSessionMetadata() { return undefined; },
  async launch(input) {
    this._active = true;
    this._sessionId = generateSessionId();
    return {
      sessionId: this._sessionId,
      extensionId: 'mock-ext-id-abc',
      extensionUrl: 'chrome-extension://mock-ext-id-abc/popup/popup.html#/home',
      chainRunning: !!input.startChain,
    };
  },
  async cleanup() {
    this._active = false;
    this._sessionId = undefined;
    return true;
  },
  getPage() { throw new Error('Mock: no real page'); },
  setActivePage() {},
  getTrackedPages() { return []; },
  classifyPageRole() { return 'other'; },
  getContext() { throw new Error('Mock: no real context'); },
  async getExtensionState() {
    return {
      currentScreen: 'home',
      currentUrl: 'chrome-extension://mock/popup.html#/home',
      isUnlocked: true,
      accountAddress: 'TXyz1234567890AbCdEfGhIjKlMnOpQrSt',
      networkName: 'Mainnet',
      balanceTrx: '100.5',
    };
  },
  setRefMap(m) { this._refMap = m; },
  getRefMap() { return this._refMap; },
  clearRefMap() { this._refMap.clear(); },
  resolveA11yRef(ref) { return this._refMap.get(ref); },
  async navigateToHome() {},
  async navigateToSettings() {},
  async navigateToUrl(url) { throw new Error('Mock: cannot navigate'); },
  async navigateToNotification() { throw new Error('Mock: no notification'); },
  async waitForNotificationPage() { throw new Error('Mock: no notification'); },
  async screenshot() {
    return { path: '/tmp/mock.png', base64: 'bW9jaw==', width: 360, height: 600 };
  },
  getEnvironmentMode() { return this._mode; },
  setContext(ctx) { this._mode = ctx; },
  getContextInfo() {
    return {
      currentContext: this._mode,
      hasSession: this._active,
      sessionId: this._sessionId,
      capabilities: ['stateSnapshot'],
      canSwitchContext: !this._active,
    };
  },
  getStateSnapshotCapability() { return undefined; },
  getBuildCapability() { return undefined; },
  getFixtureCapability() { return undefined; },
  getChainCapability() { return undefined; },
  getContractSeedingCapability() { return undefined; },
  getMockServerCapability() { return undefined; },
};

setSessionManager(mockSessionManager);
assert(hasSessionManager(), 'hasSessionManager() = true');
assert(getSessionManager() === mockSessionManager, 'getSessionManager() 返回 mock');

// 11.1 tl_get_context（无需 active session）
const ctxHandler = getToolHandler('tl_get_context');
const ctxResult = await ctxHandler({});
assert(ctxResult.ok, 'tl_get_context 成功');
assertEq(ctxResult.result.context, 'prod', 'context = prod');
assertEq(ctxResult.result.canSwitchContext, true, 'canSwitchContext = true');

// 11.2 tl_set_context
const setCtxHandler = getToolHandler('tl_set_context');
const setCtxResult = await setCtxHandler({ context: 'e2e' });
assert(setCtxResult.ok, 'tl_set_context 成功');
assertEq(setCtxResult.result.context, 'e2e', 'context 切换为 e2e');

// 11.3 tl_launch
const launchHandlerFn = getToolHandler('tl_launch');
const launchResult = await launchHandlerFn({ fixture: 'default' });
assert(launchResult.ok, 'tl_launch 成功');
assert(launchResult.result.sessionId.startsWith('tl-'), 'launch 返回 sessionId');
assertEq(launchResult.result.extensionId, 'mock-ext-id-abc', 'launch 返回 extensionId');

// 11.4 重复 launch 应失败
const launchAgain = await launchHandlerFn({});
assert(!launchAgain.ok, '重复 tl_launch 失败');
assertEq(launchAgain.error.code, 'TL_SESSION_ALREADY_RUNNING', '错误码 TL_SESSION_ALREADY_RUNNING');

// 11.5 tl_get_context 有活跃会话
const ctxResult2 = await ctxHandler({});
assert(ctxResult2.ok, 'tl_get_context 再次成功');
assertEq(ctxResult2.result.hasSession, true, 'hasSession = true');
assertEq(ctxResult2.result.canSwitchContext, false, 'canSwitchContext = false（有活跃会话）');

// 11.6 tl_set_context 被阻止
const setCtxBlocked = await setCtxHandler({ context: 'prod' });
assert(!setCtxBlocked.ok, '活跃会话时切换上下文失败');
assertEq(setCtxBlocked.error.code, 'TL_CONTEXT_SWITCH_BLOCKED', '错误码 TL_CONTEXT_SWITCH_BLOCKED');

// 11.7 tl_cleanup
const cleanupHandler = getToolHandler('tl_cleanup');
const cleanupResult = await cleanupHandler({});
assert(cleanupResult.ok, 'tl_cleanup 成功');
assertEq(cleanupResult.result.cleaned, true, 'cleaned = true');

// 11.8 cleanup 后再 cleanup
const cleanupAgain = await cleanupHandler({});
assert(!cleanupAgain.ok, '无活跃会话 cleanup 失败');
assertEq(cleanupAgain.error.code, 'TL_NO_ACTIVE_SESSION', '错误码 TL_NO_ACTIVE_SESSION');

// 11.9 tl_knowledge_last / tl_knowledge_sessions（无 session 也可以调用）
const klHandler = getToolHandler('tl_knowledge_last');
const klResult = await klHandler({ n: 5 });
assert(klResult.ok, 'tl_knowledge_last 成功');

const ksHandler = getToolHandler('tl_knowledge_sessions');
const ksResult = await ksHandler({ limit: 5 });
assert(ksResult.ok, 'tl_knowledge_sessions 成功');

// ══════════════════════════════════════════════════════
// TEST 12: MCP Server 创建
// ══════════════════════════════════════════════════════
console.log('\n═══ TEST 12: MCP Server 创建 ═══');

const server = createMcpServer({
  name: 'Test TronLink MCP Server',
  version: '0.1.0-test',
  logger: () => {}, // silent
});

assert(server !== null, 'createMcpServer 返回非空');
assert(typeof server.start === 'function', 'server.start 是函数');
assert(typeof server.stop === 'function', 'server.stop 是函数');
assert(typeof server.getServer === 'function', 'server.getServer 是函数');
assert(typeof server.getToolDefinitions === 'function', 'server.getToolDefinitions 是函数');
assertEq(server.getToolPrefix(), 'tl', 'server.getToolPrefix() = tl');
assertEq(server.getToolDefinitions().length, 31, 'server.getToolDefinitions().length = 31');

const mcpServer = server.getServer();
assert(mcpServer !== null, 'server.getServer() 返回 MCP Server 实例');

// ══════════════════════════════════════════════════════
// 结果汇总
// ══════════════════════════════════════════════════════
console.log('\n' + '═'.repeat(50));
console.log(`\n📊 tronlink-mcp-core 验证结果: ${passed} 通过, ${failed} 失败\n`);

if (failures.length > 0) {
  console.log('❌ 失败项:');
  for (const f of failures) {
    console.log(`   - ${f}`);
  }
}

process.exit(failed > 0 ? 1 : 0);
