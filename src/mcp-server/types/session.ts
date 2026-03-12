export interface SessionState {
  sessionId: string;
  isActive: boolean;
  startedAt: string;
  extensionId?: string;
  environment: 'e2e' | 'prod';
  browserConnected: boolean;
}

export interface SessionMetadata {
  schemaVersion: 1;
  sessionId: string;
  createdAt: string;
  goal?: string;
  flowTags: string[];
  tags: string[];
}

export interface SessionLaunchInput {
  /** Wallet fixture preset: 'default' | 'onboarding' | 'custom' */
  fixture?: string;
  /** Custom fixture data */
  fixtureData?: Record<string, unknown>;
  /** Start local chain */
  startChain?: boolean;
  /** Browser headless mode */
  headless?: boolean;
  /** Extension build path override */
  extensionPath?: string;
}

export interface SessionLaunchResult {
  sessionId: string;
  extensionId: string;
  extensionUrl: string;
  chainRunning?: boolean;
}

export interface SessionScreenshotOptions {
  /** Target: 'extension' | 'dapp' | 'active' */
  target?: string;
  /** Full page screenshot */
  fullPage?: boolean;
  /** Save path */
  savePath?: string;
}

export interface ScreenshotResult {
  path: string;
  base64: string;
  width: number;
  height: number;
}

export type TabRole = 'extension' | 'notification' | 'dapp' | 'other';

export interface TrackedPage {
  page: import('playwright').Page;
  role: TabRole;
  url: string;
  title?: string;
}
