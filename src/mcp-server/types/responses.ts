import type { ErrorCode } from './errors.js';

export interface ResponseMeta {
  timestamp: string;
  sessionId?: string;
  durationMs: number;
}

export interface SuccessResponse<Result = unknown> {
  meta: ResponseMeta;
  ok: true;
  result: Result;
}

export interface ErrorDetails {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

export interface ErrorResponse {
  error: ErrorDetails;
  meta: ResponseMeta;
  ok: false;
}

export type McpResponse<Result = unknown> =
  | SuccessResponse<Result>
  | ErrorResponse;
