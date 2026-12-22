import type { Condition } from './types';

export interface ConditionContext {
  items: string[];
  flags: string[];
  stats: Record<string, number>;
}

export function evaluateCondition(
  cond: Condition | undefined,
  ctx: ConditionContext
): boolean {
  if (!cond) return true;
  switch (cond.type) {
    case 'hasItem':
      return ctx.items.includes(cond.id);
    case 'hasFlag':
      return ctx.flags.includes(cond.key);
    case 'statGte':
      return (ctx.stats[cond.key] ?? 0) >= cond.value;
    case 'allOf':
      return cond.conditions.every((c) => evaluateCondition(c, ctx));
    case 'anyOf':
      return cond.conditions.some((c) => evaluateCondition(c, ctx));
    case 'not':
      return !evaluateCondition(cond.condition, ctx);
  }
}
