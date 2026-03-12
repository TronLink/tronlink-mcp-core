import type { Page } from 'playwright';

/**
 * Wait for TronLink extension to be fully loaded and ready.
 */
export async function waitForExtensionReady(
  page: Page,
  extensionId: string,
  maxWaitMs: number = 30_000,
): Promise<boolean> {
  const extensionUrl = `chrome-extension://${extensionId}/popup/popup.html`;
  const startTime = Date.now();

  try {
    await page.goto(extensionUrl, { timeout: maxWaitMs });

    // Wait for the app to render
    await page.waitForLoadState('domcontentloaded', {
      timeout: Math.max(maxWaitMs - (Date.now() - startTime), 5000),
    });

    // Wait for TronLink's React app to mount
    const remainingTime = Math.max(maxWaitMs - (Date.now() - startTime), 5000);
    await page.waitForFunction(
      () => {
        // Check if the root element has been populated by React
        const root = document.getElementById('root') || document.getElementById('app');
        return root && root.children.length > 0;
      },
      { timeout: remainingTime },
    );

    return true;
  } catch {
    return false;
  }
}

/**
 * Detect if the extension is showing the login screen.
 */
export async function isLoginScreen(page: Page): Promise<boolean> {
  try {
    const url = page.url();
    if (url.includes('#/login')) return true;

    // Check for password input on the page
    const hasPasswordInput = await page
      .locator('input[type="password"]')
      .first()
      .isVisible({ timeout: 2000 })
      .catch(() => false);

    return hasPasswordInput;
  } catch {
    return false;
  }
}

/**
 * Detect if the extension is showing the onboarding screen.
 */
export async function isOnboardingScreen(page: Page): Promise<boolean> {
  try {
    const url = page.url();
    return (
      url.includes('#/create_wallet') ||
      url.includes('#/import_wallet') ||
      url.includes('onboarding')
    );
  } catch {
    return false;
  }
}
