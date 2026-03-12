import * as fs from 'node:fs';
import * as path from 'node:path';
import type { SessionMetadata } from './types/session.js';
import type {
  RecordStepParams,
  StepRecord,
} from './types/step-record.js';
import type {
  PriorKnowledgeContext,
  PriorKnowledgeV1,
} from './types/knowledge.js';
import type { KnowledgeStepSummary, KnowledgeSessionSummary } from './types/tool-outputs.js';
import { KNOWLEDGE_DIR } from './constants.js';

export class KnowledgeStore {
  private readonly baseDir: string;

  constructor(baseDir: string = KNOWLEDGE_DIR) {
    this.baseDir = baseDir;
  }

  // ── Write operations ─────────────────────────────────

  async writeSessionMetadata(metadata: SessionMetadata): Promise<string> {
    const sessionDir = path.join(this.baseDir, metadata.sessionId);
    await fs.promises.mkdir(sessionDir, { recursive: true });
    const filePath = path.join(sessionDir, 'session.json');
    await fs.promises.writeFile(filePath, JSON.stringify(metadata, null, 2));
    return filePath;
  }

  async recordStep(params: RecordStepParams): Promise<string> {
    const stepsDir = path.join(this.baseDir, params.sessionId, 'steps');
    await fs.promises.mkdir(stepsDir, { recursive: true });

    const record: StepRecord = {
      schemaVersion: 1,
      timestamp: new Date().toISOString(),
      sessionId: params.sessionId,
      context: params.context,
      tool: params.tool,
      timing: params.timing,
      outcome: params.outcome,
      observation: params.observation,
      artifacts: params.artifacts,
      labels: params.labels,
    };

    const safeTimestamp = record.timestamp.replace(/[:.]/g, '-');
    const fileName = `${safeTimestamp}-${params.tool.name}.json`;
    const filePath = path.join(stepsDir, fileName);

    await fs.promises.writeFile(filePath, JSON.stringify(record, null, 2));
    return filePath;
  }

  // ── Read operations ──────────────────────────────────

  async getLastSteps(
    n: number = 10,
    scope: 'session' | 'global' = 'session',
    sessionId?: string,
  ): Promise<KnowledgeStepSummary[]> {
    const steps: KnowledgeStepSummary[] = [];

    if (scope === 'session' && sessionId) {
      const sessionSteps = await this.loadSessionSteps(sessionId);
      steps.push(...sessionSteps);
    } else {
      const sessions = await this.listSessionDirs();
      for (const sid of sessions) {
        const sessionSteps = await this.loadSessionSteps(sid);
        steps.push(...sessionSteps);
      }
    }

    // Sort by timestamp descending, take last N
    steps.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
    return steps.slice(0, n);
  }

  async searchSteps(
    query: string,
    scope: 'session' | 'global' = 'session',
    sessionId?: string,
    limit: number = 20,
  ): Promise<KnowledgeStepSummary[]> {
    const allSteps = await this.getLastSteps(1000, scope, sessionId);
    const tokens = tokenize(query);

    const scored = allSteps
      .map((step) => {
        let score = 0;
        const stepText =
          `${step.tool} ${step.screen} ${step.target || ''} ${step.outcome}`.toLowerCase();
        for (const token of tokens) {
          if (stepText.includes(token)) score++;
        }
        return { step, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return scored.map((s) => s.step);
  }

  async listSessions(
    limit: number = 10,
  ): Promise<KnowledgeSessionSummary[]> {
    const sessions: KnowledgeSessionSummary[] = [];
    const dirs = await this.listSessionDirs();

    for (const sid of dirs.slice(0, limit)) {
      const metaPath = path.join(this.baseDir, sid, 'session.json');
      try {
        const raw = await fs.promises.readFile(metaPath, 'utf-8');
        const meta = JSON.parse(raw) as SessionMetadata;
        const stepsDir = path.join(this.baseDir, sid, 'steps');
        let stepCount = 0;
        try {
          const files = await fs.promises.readdir(stepsDir);
          stepCount = files.filter((f) => f.endsWith('.json')).length;
        } catch {
          // No steps directory
        }
        sessions.push({
          sessionId: meta.sessionId,
          createdAt: meta.createdAt,
          goal: meta.goal,
          flowTags: meta.flowTags,
          stepCount,
        });
      } catch {
        // Skip invalid sessions
      }
    }

    return sessions;
  }

  async summarizeSessionRecipe(
    sessionId: string,
  ): Promise<
    Array<{
      step: number;
      action: string;
      target?: string;
      screen: string;
      note?: string;
    }>
  > {
    const steps = await this.loadSessionSteps(sessionId);
    return steps.map((s, i) => ({
      step: i + 1,
      action: s.tool,
      target: s.target,
      screen: s.screen,
      note: s.outcome === 'success' ? undefined : `Failed: ${s.outcome}`,
    }));
  }

  async getPriorKnowledge(
    _context: PriorKnowledgeContext,
  ): Promise<PriorKnowledgeV1> {
    // Simplified prior knowledge - full implementation would analyze
    // past 48 hours of steps for similarity scoring
    return {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      query: {
        screen: _context.screen,
        url: _context.url,
        goal: _context.goal,
      },
      relatedSessions: [],
      similarSteps: [],
      suggestedNextActions: [],
      avoid: [],
    };
  }

  // ── Private helpers ──────────────────────────────────

  private async listSessionDirs(): Promise<string[]> {
    try {
      const entries = await fs.promises.readdir(this.baseDir, {
        withFileTypes: true,
      });
      return entries
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort()
        .reverse();
    } catch {
      return [];
    }
  }

  private async loadSessionSteps(
    sessionId: string,
  ): Promise<KnowledgeStepSummary[]> {
    const stepsDir = path.join(this.baseDir, sessionId, 'steps');
    const results: KnowledgeStepSummary[] = [];

    try {
      const files = await fs.promises.readdir(stepsDir);
      for (const file of files.filter((f) => f.endsWith('.json'))) {
        try {
          const raw = await fs.promises.readFile(
            path.join(stepsDir, file),
            'utf-8',
          );
          const record = JSON.parse(raw) as StepRecord;
          results.push({
            timestamp: record.timestamp,
            tool: record.tool.name,
            screen: record.observation.screen || 'unknown',
            target: Object.values(record.tool.input).find(
              (v): v is string => typeof v === 'string',
            ),
            outcome: record.outcome.ok ? 'success' : (record.outcome.errorMessage || 'failed'),
            durationMs: record.timing?.durationMs,
          });
        } catch {
          // Skip invalid files
        }
      }
    } catch {
      // No steps directory
    }

    return results;
  }
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[\s_\-./]+/)
    .filter((t) => t.length >= 2);
}

// Global instance
let _knowledgeStore: KnowledgeStore | undefined;

export function getKnowledgeStore(): KnowledgeStore {
  if (!_knowledgeStore) {
    _knowledgeStore = new KnowledgeStore();
  }
  return _knowledgeStore;
}

export function setKnowledgeStore(store: KnowledgeStore): void {
  _knowledgeStore = store;
}
