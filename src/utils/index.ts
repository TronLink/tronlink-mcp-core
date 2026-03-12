/**
 * Generate a unique session ID.
 */
export function generateSessionId(): string {
  const timestamp = Math.floor(Date.now() / 1000);
  return `tl-${timestamp}`;
}

/**
 * Generate a file-safe timestamp string.
 */
export function generateFilesafeTimestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
