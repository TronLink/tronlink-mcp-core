import type { McpResponse } from '../types/responses.js';
import type { RecordStepParams } from '../types/step-record.js';
import { getSessionManager, hasSessionManager } from '../session-manager.js';
import { getKnowledgeStore } from '../knowledge-store.js';
import { collectObservation, redactSensitiveFields } from './helpers.js';

export interface RunToolOptions {
  /** Whether to record this tool call in the knowledge store */
  record?: boolean;
  /** Labels for the step record */
  labels?: string[];
}

/**
 * Wrapper that executes a tool handler and records the step in the knowledge store.
 */
export async function runTool<T>(
  toolName: string,
  input: Record<string, unknown>,
  handler: () => Promise<McpResponse<T>>,
  options: RunToolOptions = {},
): Promise<McpResponse<T>> {
  const startTime = Date.now();
  const startedAt = new Date().toISOString();
  const { record = true, labels } = options;

  let response: McpResponse<T>;

  try {
    response = await handler();
  } catch (error) {
    response = {
      ok: false,
      error: {
        code: 'TL_INTERNAL_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      meta: {
        timestamp: new Date().toISOString(),
        durationMs: Date.now() - startTime,
      },
    };
  }

  // Record step if we have an active session
  if (record && hasSessionManager()) {
    const sm = getSessionManager();
    const sessionId = sm.getSessionId();
    if (sessionId) {
      try {
        const observation = await collectObservation();
        const params: RecordStepParams = {
          sessionId,
          context: sm.getEnvironmentMode(),
          tool: {
            name: toolName,
            input: redactSensitiveFields(input),
          },
          timing: {
            startedAt,
            completedAt: new Date().toISOString(),
            durationMs: Date.now() - startTime,
          },
          outcome: {
            ok: response.ok,
            errorCode: response.ok ? undefined : response.error.code,
            errorMessage: response.ok ? undefined : response.error.message,
            resultSummary: response.ok
              ? summarizeResult(response.result)
              : undefined,
          },
          observation,
          labels,
        };

        await getKnowledgeStore().recordStep(params);
      } catch {
        // Don't let recording failures break tool execution
      }
    }
  }

  return response;
}

function summarizeResult(result: unknown): string {
  if (!result || typeof result !== 'object') return String(result);
  const obj = result as Record<string, unknown>;
  // Pick a few key fields for summary
  const keys = ['clicked', 'typed', 'navigated', 'found', 'success', 'sessionId', 'address'];
  const parts: string[] = [];
  for (const key of keys) {
    if (key in obj) {
      parts.push(`${key}=${String(obj[key])}`);
    }
  }
  return parts.join(', ') || 'ok';
}
