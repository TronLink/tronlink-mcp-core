import type { NavigateInput, SwitchTabInput, CloseTabInput, WaitForNotificationInput } from '../types/tool-inputs.js';
import type {
  NavigateResult,
  SwitchTabResult,
  CloseTabResult,
  WaitForNotificationResult,
} from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager } from '../session-manager.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';
import { TIMEOUTS, TRONLINK_URLS } from '../constants.js';

export async function handleNavigate(
  input: NavigateInput,
): Promise<McpResponse<NavigateResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    let currentUrl: string;

    switch (input.target) {
      case 'home':
        await sm.navigateToHome();
        currentUrl = sm.getPage().url();
        break;
      case 'settings':
        await sm.navigateToSettings();
        currentUrl = sm.getPage().url();
        break;
      case 'notification': {
        const notifPage = await sm.navigateToNotification();
        currentUrl = notifPage.url();
        break;
      }
      case 'url': {
        if (!input.url) {
          return createErrorResponse(
            ErrorCodes.TL_INVALID_INPUT,
            'URL is required when target is "url".',
            undefined,
            sessionId,
            startTime,
          );
        }
        const page = await sm.navigateToUrl(input.url);
        currentUrl = page.url();
        break;
      }
      default: {
        // Navigate to a TronLink popup route
        const urlMap: Record<string, string> = {
          send: TRONLINK_URLS.POPUP_SEND,
          receive: TRONLINK_URLS.POPUP_RECEIVE,
          assets: TRONLINK_URLS.POPUP_ASSETS,
          address_book: TRONLINK_URLS.POPUP_ADDRESS_BOOK,
          node_management: TRONLINK_URLS.POPUP_NODE_MANAGEMENT,
          dapp_list: TRONLINK_URLS.POPUP_DAPP_LIST,
          swap: TRONLINK_URLS.POPUP_HOME, // TronLink may not have separate swap route
        };

        const hash = urlMap[input.target];
        if (!hash) {
          return createErrorResponse(
            ErrorCodes.TL_NAVIGATION_FAILED,
            `Unknown navigation target: ${input.target}`,
            undefined,
            sessionId,
            startTime,
          );
        }

        const page = sm.getPage();
        const baseUrl = page.url().split('#')[0];
        await page.goto(`${baseUrl}${hash}`, {
          timeout: TIMEOUTS.NAVIGATION,
        });
        currentUrl = page.url();
      }
    }

    return createSuccessResponse<NavigateResult>(
      {
        navigated: true,
        target: input.target,
        currentUrl,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_NAVIGATION_FAILED,
      `Navigation failed: ${extractErrorMessage(error)}`,
      { target: input.target },
      sessionId,
      startTime,
    );
  }
}

export async function handleSwitchToTab(
  input: SwitchTabInput,
): Promise<McpResponse<SwitchTabResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    const pages = sm.getTrackedPages();
    let target = pages.find((p) => {
      if (input.role && p.role !== input.role) return false;
      if (input.urlPattern && !p.url.includes(input.urlPattern)) return false;
      return true;
    });

    if (!target) {
      return createErrorResponse(
        ErrorCodes.TL_TARGET_NOT_FOUND,
        'No matching tab found.',
        { role: input.role, urlPattern: input.urlPattern },
        sessionId,
        startTime,
      );
    }

    sm.setActivePage(target.page);
    await target.page.bringToFront();

    return createSuccessResponse<SwitchTabResult>(
      {
        switched: true,
        url: target.url,
        role: target.role,
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to switch tab: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleCloseTab(
  input: CloseTabInput,
): Promise<McpResponse<CloseTabResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    const pages = sm.getTrackedPages();
    const target = pages.find((p) => {
      if (input.role && p.role !== input.role) return false;
      if (input.urlPattern && !p.url.includes(input.urlPattern)) return false;
      return true;
    });

    if (!target) {
      return createErrorResponse(
        ErrorCodes.TL_TARGET_NOT_FOUND,
        'No matching tab found to close.',
        { role: input.role, urlPattern: input.urlPattern },
        sessionId,
        startTime,
      );
    }

    await target.page.close();

    return createSuccessResponse<CloseTabResult>(
      { closed: true },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_INTERNAL_ERROR,
      `Failed to close tab: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleWaitForNotification(
  input: WaitForNotificationInput,
): Promise<McpResponse<WaitForNotificationResult>> {
  const startTime = Date.now();
  const sm = getSessionManager();
  const sessionId = sm.getSessionId();

  if (!sm.hasActiveSession()) {
    return createErrorResponse(
      ErrorCodes.TL_NO_ACTIVE_SESSION,
      'No active session.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    const timeout = input.timeout || TIMEOUTS.NOTIFICATION;
    const page = await sm.waitForNotificationPage(timeout);
    sm.setActivePage(page);

    return createSuccessResponse<WaitForNotificationResult>(
      {
        found: true,
        url: page.url(),
      },
      sessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_WAIT_TIMEOUT,
      `Notification popup did not appear: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
