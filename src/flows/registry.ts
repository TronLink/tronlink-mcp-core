import type { FlowRecipe, FlowSummary } from './types.js';

/**
 * Registry for flow recipes.
 * Follows the same global-singleton pattern as KnowledgeStore and SessionManager.
 */
export class FlowRegistry {
  private recipes: Map<string, FlowRecipe> = new Map();

  register(recipe: FlowRecipe): void {
    this.recipes.set(recipe.id, recipe);
  }

  registerAll(recipes: FlowRecipe[]): void {
    for (const recipe of recipes) {
      this.register(recipe);
    }
  }

  get(id: string): FlowRecipe | undefined {
    return this.recipes.get(id);
  }

  list(filters?: { tag?: string; context?: 'e2e' | 'prod' }): FlowSummary[] {
    let recipes = Array.from(this.recipes.values());

    if (filters?.tag) {
      recipes = recipes.filter((r) => r.tags.includes(filters.tag!));
    }
    if (filters?.context) {
      recipes = recipes.filter(
        (r) => r.context === 'both' || r.context === filters.context,
      );
    }

    return recipes.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      context: r.context,
      params: r.params,
      stepCount: r.steps.length,
      tags: r.tags,
    }));
  }

  has(id: string): boolean {
    return this.recipes.has(id);
  }

  count(): number {
    return this.recipes.size;
  }
}

// ── Global singleton ──────────────────────────────

let _flowRegistry: FlowRegistry | undefined;

export function getFlowRegistry(): FlowRegistry {
  if (!_flowRegistry) {
    _flowRegistry = new FlowRegistry();
  }
  return _flowRegistry;
}

export function setFlowRegistry(registry: FlowRegistry): void {
  _flowRegistry = registry;
}
