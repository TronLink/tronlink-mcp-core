import type {
  KnowledgeLastInput,
  KnowledgeSearchInput,
  KnowledgeSummarizeInput,
  KnowledgeSessionsInput,
} from '../types/tool-inputs.js';
import type {
  KnowledgeStepSummary,
  KnowledgeSessionSummary,
  KnowledgeSummarizeResult,
} from '../types/tool-outputs.js';
import type { McpResponse } from '../types/responses.js';
import { getSessionManager, hasSessionManager } from '../session-manager.js';
import { getKnowledgeStore } from '../knowledge-store.js';
import { ErrorCodes } from '../types/errors.js';
import { createErrorResponse, createSuccessResponse } from '../utils/response.js';
import { extractErrorMessage } from '../utils/errors.js';

export async function handleKnowledgeLast(
  input: KnowledgeLastInput,
): Promise<McpResponse<KnowledgeStepSummary[]>> {
  const startTime = Date.now();
  const sessionId = hasSessionManager()
    ? getSessionManager().getSessionId()
    : undefined;

  try {
    const store = getKnowledgeStore();
    const n = input.n || 10;
    const scope = (input.scope as 'session' | 'global') || 'session';

    const steps = await store.getLastSteps(n, scope, sessionId);

    return createSuccessResponse(steps, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_KNOWLEDGE_ERROR,
      `Failed to get last steps: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleKnowledgeSearch(
  input: KnowledgeSearchInput,
): Promise<McpResponse<KnowledgeStepSummary[]>> {
  const startTime = Date.now();
  const sessionId = hasSessionManager()
    ? getSessionManager().getSessionId()
    : undefined;

  try {
    const store = getKnowledgeStore();
    const scope = (input.scope as 'session' | 'global') || 'session';
    const limit = input.limit || 20;

    const steps = await store.searchSteps(
      input.query,
      scope,
      sessionId,
      limit,
    );

    return createSuccessResponse(steps, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_KNOWLEDGE_ERROR,
      `Knowledge search failed: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}

export async function handleKnowledgeSummarize(
  input: KnowledgeSummarizeInput,
): Promise<McpResponse<KnowledgeSummarizeResult>> {
  const startTime = Date.now();
  const currentSessionId = hasSessionManager()
    ? getSessionManager().getSessionId()
    : undefined;
  const targetSessionId = input.sessionId || currentSessionId;

  if (!targetSessionId) {
    return createErrorResponse(
      ErrorCodes.TL_KNOWLEDGE_ERROR,
      'No session ID provided and no active session.',
      undefined,
      undefined,
      startTime,
    );
  }

  try {
    const store = getKnowledgeStore();
    const recipe = await store.summarizeSessionRecipe(targetSessionId);

    return createSuccessResponse<KnowledgeSummarizeResult>(
      {
        sessionId: targetSessionId,
        recipe,
      },
      currentSessionId,
      startTime,
    );
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_KNOWLEDGE_ERROR,
      `Failed to summarize session: ${extractErrorMessage(error)}`,
      undefined,
      currentSessionId,
      startTime,
    );
  }
}

export async function handleKnowledgeSessions(
  input: KnowledgeSessionsInput,
): Promise<McpResponse<KnowledgeSessionSummary[]>> {
  const startTime = Date.now();
  const sessionId = hasSessionManager()
    ? getSessionManager().getSessionId()
    : undefined;

  try {
    const store = getKnowledgeStore();
    const sessions = await store.listSessions(input.limit || 10);

    return createSuccessResponse(sessions, sessionId, startTime);
  } catch (error) {
    return createErrorResponse(
      ErrorCodes.TL_KNOWLEDGE_ERROR,
      `Failed to list sessions: ${extractErrorMessage(error)}`,
      undefined,
      sessionId,
      startTime,
    );
  }
}
