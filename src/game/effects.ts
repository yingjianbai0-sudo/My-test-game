import type { Effect } from './types';

export interface EffectContext {
  items: string[];
  flags: string[];
  stats: Record<string, number>;
  endingId: string | null;
}

export function applyEffect(effect: Effect, ctx: EffectContext): EffectContext {
  switch (effect.type) {
    case 'addItem':
      if (!ctx.items.includes(effect.id)) {
        ctx.items = [...ctx.items, effect.id];
      }
      return ctx;
    case 'removeItem':
      ctx.items = ctx.items.filter((i) => i !== effect.id);
      return ctx;
    case 'addStat':
      ctx.stats = {
        ...ctx.stats,
        [effect.key]: (ctx.stats[effect.key] ?? 0) + effect.value
      };
      return ctx;
    case 'addFlag':
      if (!ctx.flags.includes(effect.key)) {
        ctx.flags = [...ctx.flags, effect.key];
      }
      return ctx;
    case 'setEnding':
      ctx.endingId = effect.id;
      return ctx;
  }
}

export function applyEffects(
  effects: Effect[] | undefined,
  ctx: EffectContext
): EffectContext {
  if (!effects) return ctx;
  let result = ctx;
  for (const e of effects) {
    result = applyEffect(e, result);
  }
  return result;
}
