import type { BrowserContext } from 'playwright';

/**
 * Resolve the TronLink extension ID from the browser context.
 * Chrome assigns extension IDs based on the extension's public key.
 */
export async function resolveExtensionId(
  context: BrowserContext,
  maxWaitMs: number = 10_000,
): Promise<string> {
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    // Check all pages for extension URLs
    const pages = context.pages();
    for (const page of pages) {
      const url = page.url();
      // TronLink extension URLs follow pattern: chrome-extension://<id>/popup/popup.html
      const match = url.match(/^chrome-extension:\/\/([a-z]{32})\//);
      if (match) {
        return match[1];
      }
    }

    // Also check service workers
    const workers = context.serviceWorkers();
    for (const worker of workers) {
      const url = worker.url();
      const match = url.match(/^chrome-extension:\/\/([a-z]{32})\//);
      if (match) {
        return match[1];
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(
    'Failed to resolve TronLink extension ID. Extension may not have loaded.',
  );
}
