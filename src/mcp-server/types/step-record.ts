export interface StepRecord {
  schemaVersion: 1;
  timestamp: string;
  sessionId: string;
  context?: 'e2e' | 'prod';
  tool: StepRecordTool;
  timing?: StepRecordTiming;
  outcome: StepRecordOutcome;
  observation: StepRecordObservation;
  artifacts?: StepRecordArtifacts;
  labels?: string[];
}

export interface StepRecordTool {
  name: string;
  input: Record<string, unknown>;
}

export interface StepRecordTiming {
  startedAt: string;
  completedAt: string;
  durationMs: number;
}

export interface StepRecordOutcome {
  ok: boolean;
  errorCode?: string;
  errorMessage?: string;
  resultSummary?: string;
}

export interface StepRecordObservation {
  screen?: string;
  url?: string;
  testIds?: string[];
  a11yNames?: string[];
  accountAddress?: string;
  networkName?: string;
}

export interface StepRecordArtifacts {
  screenshotPath?: string;
}

export interface RecordStepParams {
  sessionId: string;
  context?: 'e2e' | 'prod';
  tool: StepRecordTool;
  timing?: StepRecordTiming;
  outcome: StepRecordOutcome;
  observation: StepRecordObservation;
  artifacts?: StepRecordArtifacts;
  labels?: string[];
}
