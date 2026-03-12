import type { TargetSelection } from '../types/tool-inputs.js';

/**
 * Validate that exactly one target selector is provided.
 */
export function validateTargetSelection(
  input: TargetSelection,
): { valid: true; type: string; value: string } | { valid: false; error: string } {
  const provided: Array<{ type: string; value: string }> = [];

  if (input.a11yRef) provided.push({ type: 'a11yRef', value: input.a11yRef });
  if (input.testId) provided.push({ type: 'testId', value: input.testId });
  if (input.selector) provided.push({ type: 'selector', value: input.selector });

  if (provided.length === 0) {
    return {
      valid: false,
      error: 'At least one of a11yRef, testId, or selector must be provided.',
    };
  }

  if (provided.length > 1) {
    return {
      valid: false,
      error: `Only one target type should be provided, got: ${provided.map((p) => p.type).join(', ')}`,
    };
  }

  return { valid: true, ...provided[0] };
}

/**
 * Get a human-readable label for a target selection.
 */
export function getTargetLabel(input: TargetSelection): string {
  if (input.a11yRef) return `a11yRef:${input.a11yRef}`;
  if (input.testId) return `testId:${input.testId}`;
  if (input.selector) return `selector:${input.selector}`;
  return 'unknown';
}
