export interface PriorKnowledgeV1 {
  schemaVersion: 1;
  generatedAt: string;
  query: PriorKnowledgeQuery;
  relatedSessions: PriorKnowledgeRelatedSession[];
  similarSteps: PriorKnowledgeSimilarStep[];
  suggestedNextActions: PriorKnowledgeSuggestedAction[];
  avoid?: PriorKnowledgeAvoid[];
}

export interface PriorKnowledgeQuery {
  screen: string;
  url?: string;
  goal?: string;
}

export interface PriorKnowledgeRelatedSession {
  sessionId: string;
  goal?: string;
  flowTags: string[];
  stepCount: number;
  createdAt: string;
}

export interface PriorKnowledgeSimilarStep {
  sessionId: string;
  timestamp: string;
  tool: string;
  screen: string;
  target?: string;
  outcome: string;
  similarity: number;
}

export interface PriorKnowledgeSuggestedAction {
  rank: number;
  action: 'click' | 'type' | 'wait_for' | 'navigate' | 'wait_for_notification';
  rationale: string;
  confidence: number;
  preferredTarget: PriorKnowledgeTarget;
  fallbackTargets?: PriorKnowledgeTarget[];
}

export interface PriorKnowledgeTarget {
  type: 'a11yRef' | 'testId' | 'selector';
  value: string;
}

export interface PriorKnowledgeAvoid {
  action: string;
  target?: string;
  reason: string;
  failureCount: number;
}

export interface PriorKnowledgeContext {
  screen: string;
  url?: string;
  goal?: string;
  currentTestIds?: string[];
  currentA11yNames?: string[];
}
