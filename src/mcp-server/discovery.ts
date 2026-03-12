import type { Locator, Page } from 'playwright';
import type { A11yNodeTrimmed, IncludedRole, TestIdItem } from './types/discovery.js';
import { LIMITS } from './constants.js';

const INCLUDED_ROLES: Set<string> = new Set<IncludedRole>([
  'button',
  'checkbox',
  'combobox',
  'dialog',
  'heading',
  'img',
  'link',
  'list',
  'listbox',
  'listitem',
  'menuitem',
  'navigation',
  'option',
  'radio',
  'tab',
  'tabpanel',
  'textbox',
]);

/**
 * Collect all data-testid elements from the page.
 */
export async function collectTestIds(
  page: Page,
  limit: number = LIMITS.MAX_TEST_IDS,
): Promise<TestIdItem[]> {
  try {
    const items = await page.evaluate((maxItems: number) => {
      const elements = document.querySelectorAll('[data-testid]');
      const results: Array<{
        testId: string;
        visible: boolean;
        textPreview?: string;
      }> = [];

      for (const el of elements) {
        if (results.length >= maxItems) break;
        const htmlEl = el as HTMLElement;
        const testId = htmlEl.getAttribute('data-testid') || '';
        const rect = htmlEl.getBoundingClientRect();
        const visible =
          rect.width > 0 &&
          rect.height > 0 &&
          getComputedStyle(htmlEl).visibility !== 'hidden';
        const text = (htmlEl.textContent || '').trim().slice(0, 80) || undefined;

        results.push({ testId, visible, textPreview: text });
      }

      return results;
    }, limit);

    return items;
  } catch {
    return [];
  }
}

/**
 * Collect a trimmed accessibility snapshot of the page.
 * Assigns deterministic refs (e1, e2, ...) to interactive elements.
 */
export async function collectTrimmedA11ySnapshot(
  page: Page,
): Promise<{ tree: A11yNodeTrimmed; refMap: Map<string, string> }> {
  const refMap = new Map<string, string>();
  let refCounter = 0;

  try {
    // Use Playwright's built-in accessibility snapshot
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const snapshot = await (page as any).accessibility.snapshot({ interestingOnly: true });

    if (!snapshot) {
      return {
        tree: { role: 'document', name: 'empty', children: [] },
        refMap,
      };
    }

    function trimNode(
      node: {
        role: string;
        name?: string;
        children?: Array<{ role: string; name?: string; children?: unknown[] }>;
        [key: string]: unknown;
      },
      depth: number,
    ): A11yNodeTrimmed | null {
      if (depth > LIMITS.MAX_A11Y_DEPTH) return null;

      const role = node.role?.toLowerCase() || 'generic';

      // Skip generic/none roles unless they have interesting children
      if (
        (role === 'generic' || role === 'none') &&
        (!node.children || node.children.length === 0)
      ) {
        return null;
      }

      const trimmed: A11yNodeTrimmed = { role };

      if (node.name) {
        trimmed.name = node.name.slice(0, LIMITS.TEXT_PREVIEW_LENGTH);
      }

      // Assign ref to interactive elements
      if (INCLUDED_ROLES.has(role)) {
        refCounter++;
        const ref = `e${refCounter}`;
        trimmed.ref = ref;

        // Build a selector for this element
        const selector = buildSelectorForNode(node);
        if (selector) {
          refMap.set(ref, selector);
        }
      }

      // Process children
      if (node.children && Array.isArray(node.children)) {
        const children: A11yNodeTrimmed[] = [];
        for (const child of node.children) {
          const trimmedChild = trimNode(
            child as Parameters<typeof trimNode>[0],
            depth + 1,
          );
          if (trimmedChild) children.push(trimmedChild);
        }
        if (children.length > 0) {
          trimmed.children = children;
        }
      }

      return trimmed;
    }

    const tree = trimNode(snapshot as Parameters<typeof trimNode>[0], 0);
    return {
      tree: tree || { role: 'document', name: 'empty', children: [] },
      refMap,
    };
  } catch {
    return {
      tree: { role: 'document', name: 'error', children: [] },
      refMap,
    };
  }
}

function buildSelectorForNode(node: {
  role: string;
  name?: string;
  [key: string]: unknown;
}): string | null {
  const role = node.role?.toLowerCase();
  const name = node.name;

  if (!role) return null;

  // Build ARIA-based selector
  if (name) {
    return `[role="${role}"][aria-label="${name}"], ${role === 'button' ? `button:has-text("${name}")` : `[role="${role}"]:has-text("${name}")`}`;
  }

  return `[role="${role}"]`;
}

/**
 * Wait for a target element and return its locator.
 */
export async function waitForTarget(
  page: Page,
  targetType: 'a11yRef' | 'testId' | 'selector',
  targetValue: string,
  resolveRef?: (ref: string) => string | undefined,
  timeout: number = 10_000,
): Promise<Locator> {
  let selector: string;

  switch (targetType) {
    case 'a11yRef': {
      if (!resolveRef) {
        throw new Error(
          'resolveA11yRef function required for a11yRef targets',
        );
      }
      const resolved = resolveRef(targetValue);
      if (!resolved) {
        throw new Error(
          `Cannot resolve accessibility ref "${targetValue}". Run tl_accessibility_snapshot first.`,
        );
      }
      selector = resolved;
      break;
    }
    case 'testId':
      selector = `[data-testid="${targetValue}"]`;
      break;
    case 'selector':
      selector = targetValue;
      break;
    default:
      throw new Error(`Unknown target type: ${targetType as string}`);
  }

  // Handle composite selectors (comma-separated) - try each one
  const selectors = selector.split(',').map((s) => s.trim());

  for (const sel of selectors) {
    try {
      const locator = page.locator(sel);
      await locator.first().waitFor({ state: 'visible', timeout });
      return locator.first();
    } catch {
      // Try next selector
    }
  }

  // Final attempt with the full selector
  const locator = page.locator(selectors[0]);
  await locator.first().waitFor({ state: 'visible', timeout });
  return locator.first();
}
