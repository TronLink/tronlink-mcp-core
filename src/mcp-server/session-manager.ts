import type { Page, BrowserContext } from 'playwright';
import type {
  BuildCapability,
  ChainCapability,
  ContractSeedingCapability,
  EnvironmentMode,
  FixtureCapability,
  GasFreeCapability,
  MockServerCapability,
  MultiSigCapability,
  OnChainCapability,
  StateSnapshotCapability,
} from '../capabilities/types.js';
import type {
  ScreenshotResult,
  SessionLaunchInput,
  SessionLaunchResult,
  SessionMetadata,
  SessionScreenshotOptions,
  SessionState,
  TabRole,
  TrackedPage,
} from './types/session.js';
import type { StateSnapshot } from '../capabilities/types.js';

/**
 * Interface that consumers must implement to provide TronLink-specific session logic.
 * This is the main extension point for the MCP core library.
 */
export interface ISessionManager {
  // ── Session lifecycle ──────────────────────────────────
  hasActiveSession(): boolean;
  getSessionId(): string | undefined;
  getSessionState(): SessionState | undefined;
  getSessionMetadata(): SessionMetadata | undefined;
  launch(input: SessionLaunchInput): Promise<SessionLaunchResult>;
  cleanup(): Promise<boolean>;

  // ── Page management ────────────────────────────────────
  getPage(): Page;
  setActivePage(page: Page): void;
  getTrackedPages(): TrackedPage[];
  classifyPageRole(page: Page, extensionId?: string): TabRole;
  getContext(): BrowserContext;

  // ── Extension state ────────────────────────────────────
  getExtensionState(): Promise<StateSnapshot>;

  // ── Accessibility references ───────────────────────────
  setRefMap(map: Map<string, string>): void;
  getRefMap(): Map<string, string>;
  clearRefMap(): void;
  resolveA11yRef(ref: string): string | undefined;

  // ── Navigation ─────────────────────────────────────────
  navigateToHome(): Promise<void>;
  navigateToSettings(): Promise<void>;
  navigateToUrl(url: string): Promise<Page>;
  navigateToNotification(): Promise<Page>;
  waitForNotificationPage(timeoutMs: number): Promise<Page>;

  // ── Screenshots ────────────────────────────────────────
  screenshot(options: SessionScreenshotOptions): Promise<ScreenshotResult>;

  // ── Capabilities (optional) ────────────────────────────
  getBuildCapability?(): BuildCapability | undefined;
  getFixtureCapability?(): FixtureCapability | undefined;
  getChainCapability?(): ChainCapability | undefined;
  getContractSeedingCapability?(): ContractSeedingCapability | undefined;
  getStateSnapshotCapability?(): StateSnapshotCapability | undefined;
  getMockServerCapability?(): MockServerCapability | undefined;
  getMultiSigCapability?(): MultiSigCapability | undefined;
  getOnChainCapability?(): OnChainCapability | undefined;
  getGasFreeCapability?(): GasFreeCapability | undefined;

  // ── Environment ────────────────────────────────────────
  getEnvironmentMode(): EnvironmentMode;
  setContext(
    context: 'e2e' | 'prod',
    options?: Record<string, unknown>,
  ): void;
  getContextInfo(): {
    currentContext: EnvironmentMode;
    hasSession: boolean;
    sessionId?: string;
    capabilities: string[];
    canSwitchContext: boolean;
  };
}

// ── Global session manager holder ──────────────────────────

let _sessionManager: ISessionManager | undefined;

export function setSessionManager(manager: ISessionManager): void {
  _sessionManager = manager;
}

export function getSessionManager(): ISessionManager {
  if (!_sessionManager) {
    throw new Error(
      'SessionManager not initialized. Call setSessionManager() before using tools.',
    );
  }
  return _sessionManager;
}

export function hasSessionManager(): boolean {
  return _sessionManager !== undefined;
}
