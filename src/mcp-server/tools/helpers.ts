import type { Page } from 'playwright';
import type { StepRecordObservation } from '../types/step-record.js';
import { getSessionManager, hasSessionManager } from '../session-manager.js';
import { collectTestIds } from '../discovery.js';

/**
 * Collect observation data from the current page state.
 */
export async function collectObservation(
  page?: Page,
): Promise<StepRecordObservation> {
  const observation: StepRecordObservation = {};

  if (!page) {
    if (hasSessionManager()) {
      try {
        page = getSessionManager().getPage();
      } catch {
        return observation;
      }
    } else {
      return observation;
    }
  }

  try {
    observation.url = page.url();
    observation.screen = detectScreenFromUrl(observation.url);

    // Collect test IDs for observation
    const testIds = await collectTestIds(page, 20);
    observation.testIds = testIds.map((t) => t.testId);
  } catch {
    // Page might be closed or navigating
  }

  // Get account info from session manager if available
  if (hasSessionManager()) {
    try {
      const sm = getSessionManager();
      const state = await sm.getExtensionState();
      observation.accountAddress = state.accountAddress;
      observation.networkName = state.networkName;
      observation.screen = state.currentScreen || observation.screen;
    } catch {
      // State not available
    }
  }

  return observation;
}

/**
 * Detect the current screen name from a TronLink URL.
 */
export function detectScreenFromUrl(url: string): string {
  if (!url) return 'unknown';

  // TronLink popup routes
  if (url.includes('#/home')) return 'home';
  if (url.includes('#/login')) return 'login';
  if (url.includes('#/settings')) return 'settings';
  if (url.includes('#/transfer')) return 'send';
  if (url.includes('#/receive')) return 'receive';
  if (url.includes('#/sign')) return 'sign';
  if (url.includes('#/broadcast')) return 'broadcast';
  if (url.includes('#/assets_management')) return 'assets';
  if (url.includes('#/address_book')) return 'address_book';
  if (url.includes('#/node_management')) return 'node_management';
  if (url.includes('#/dapp_list')) return 'dapp_list';
  if (url.includes('#/create_wallet')) return 'create_wallet';
  if (url.includes('#/import_wallet')) return 'import_wallet';
  if (url.includes('#/export_account')) return 'export_account';
  if (url.includes('#/add_wallet')) return 'add_wallet';
  if (url.includes('secondary_popup')) return 'notification';
  if (url.includes('popup.html')) return 'home';

  return 'unknown';
}

/**
 * Sensitive fields that should be redacted before recording.
 */
const SENSITIVE_PATTERNS = [
  /password/i,
  /mnemonic/i,
  /seed/i,
  /private.?key/i,
  /secret/i,
  /0x[a-fA-F0-9]{64}/,
];

/**
 * Redact sensitive fields from tool input before recording.
 */
export function redactSensitiveFields(
  input: Record<string, unknown>,
): Record<string, unknown> {
  const redacted: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(input)) {
    if (SENSITIVE_PATTERNS.some((p) => p.test(key))) {
      redacted[key] = '[REDACTED]';
    } else if (typeof value === 'string' && SENSITIVE_PATTERNS.some((p) => p.test(value))) {
      redacted[key] = '[REDACTED]';
    } else {
      redacted[key] = value;
    }
  }

  return redacted;
}
