import { describe, it, expect } from 'vitest';
import { evaluateCondition } from '../../src/game/conditions';
import { applyEffects, type EffectContext } from '../../src/game/effects';
import { content } from '../../src/game/content';

function ctx(partial: Partial<EffectContext> = {}): EffectContext {
  return {
    items: [],
    flags: [],
    stats: {},
    endingId: null,
    ...partial
  };
}

describe('conditions', () => {
  it('hasItem', () => {
    expect(
      evaluateCondition({ type: 'hasItem', id: 'a' }, { items: ['a'], flags: [], stats: {} })
    ).toBe(true);
    expect(
      evaluateCondition({ type: 'hasItem', id: 'b' }, { items: ['a'], flags: [], stats: {} })
    ).toBe(false);
  });

  it('statGte', () => {
    expect(
      evaluateCondition(
        { type: 'statGte', key: 'insight', value: 3 },
        { items: [], flags: [], stats: { insight: 3 } }
      )
    ).toBe(true);
    expect(
      evaluateCondition(
        { type: 'statGte', key: 'insight', value: 3 },
        { items: [], flags: [], stats: { insight: 2 } }
      )
    ).toBe(false);
  });

  it('allOf / anyOf / not', () => {
    const c = {
      type: 'allOf' as const,
      conditions: [
        { type: 'hasItem' as const, id: 'a' },
        { type: 'hasFlag' as const, key: 'f' }
      ]
    };
    expect(evaluateCondition(c, { items: ['a'], flags: ['f'], stats: {} })).toBe(true);
    expect(evaluateCondition(c, { items: ['a'], flags: [], stats: {} })).toBe(false);

    const anyC = {
      type: 'anyOf' as const,
      conditions: [
        { type: 'hasItem' as const, id: 'a' },
        { type: 'hasItem' as const, id: 'b' }
      ]
    };
    expect(evaluateCondition(anyC, { items: ['b'], flags: [], stats: {} })).toBe(true);

    expect(
      evaluateCondition(
        { type: 'not', condition: { type: 'hasItem', id: 'a' } },
        { items: [], flags: [], stats: {} }
      )
    ).toBe(true);
  });
});

describe('student id gate', () => {
  it('cannot take student id without all conditions', () => {
    const desk = content.dialogues['d_desk'];
    const options = desk.nodes['start'].options;
    const takeOption = options.find((o) => o.text === '用点名册垫着夹出来');
    expect(takeOption).toBeTruthy();
    const cond = takeOption!.condition!;

    const missing = ctx({ items: ['duty_sheet'], flags: [], stats: { insight: 1 } });
    expect(evaluateCondition(cond, missing)).toBe(false);

    const full = ctx({
      items: ['duty_sheet', 'roll_book', 'handprint'],
      flags: ['silent_ok', 'knows_desk_rule'],
      stats: { insight: 3 }
    });
    expect(evaluateCondition(cond, full)).toBe(true);
  });
});

describe('bad endings', () => {
  it('erasing name triggers bad_erased', () => {
    const node = content.dialogues['d_blackboard'].nodes['n1'];
    const opt = node.options.find((o) => o.text.includes('擦掉'));
    expect(opt?.effects?.some((e) => e.type === 'setEnding' && e.id === 'bad_erased')).toBe(true);
  });

  it('answering broadcast triggers bad_answered', () => {
    const node = content.dialogues['d_door'].nodes['n2'];
    const opt = node.options.find((o) => o.text.includes('应答'));
    expect(opt?.effects?.some((e) => e.type === 'setEnding' && e.id === 'bad_answered')).toBe(true);
  });

  it('sitting triggers bad_sat', () => {
    const node = content.dialogues['d_desk'].nodes['start'];
    const opt = node.options.find((o) => o.text.includes('坐上空位'));
    expect(opt?.effects?.some((e) => e.type === 'setEnding' && e.id === 'bad_sat')).toBe(true);
  });

  it('taking directly triggers bad_taken', () => {
    const node = content.dialogues['d_desk'].nodes['start'];
    const opt = node.options.find((o) => o.text.includes('直接用手'));
    expect(opt?.effects?.some((e) => e.type === 'setEnding' && e.id === 'bad_taken')).toBe(true);
  });

  it('accusing without evidence triggers bad_accused', () => {
    const node = content.dialogues['d_linwan'].nodes['key_choice'];
    const opts = node.options.filter((o) => o.text.includes('你不是今天的学生'));
    expect(opts.length).toBe(2);
    const badOne = opts.find((o) =>
      o.effects?.some((e) => e.type === 'setEnding' && e.id === 'bad_accused')
    );
    expect(badOne).toBeTruthy();
    const cond = badOne!.condition!;
    const insufficient = ctx({ items: [], flags: [], stats: {} });
    expect(evaluateCondition(cond, insufficient)).toBe(true);
    const full = ctx({
      items: ['duty_sheet', 'roll_book'],
      flags: ['suspicious'],
      stats: {}
    });
    expect(evaluateCondition(cond, full)).toBe(false);
  });

  it('offering to replace triggers bad_replaced', () => {
    const node = content.dialogues['d_linwan'].nodes['key_choice'];
    const opt = node.options.find((o) => o.text.includes('替你值日'));
    expect(opt?.effects?.some((e) => e.type === 'setEnding' && e.id === 'bad_replaced')).toBe(true);
  });
});

describe('good endings', () => {
  it('returning student id triggers escape', () => {
    const node = content.dialogues['d_linwan'].nodes['key_choice'];
    const opt = node.options.find((o) => o.text.includes('还给她'));
    expect(opt?.effects?.some((e) => e.type === 'setEnding' && e.id === 'escape')).toBe(true);
  });

  it('accusing with evidence triggers stay', () => {
    const node = content.dialogues['d_linwan'].nodes['key_choice'];
    const opts = node.options.filter((o) => o.text.includes('你不是今天的学生'));
    const goodOne = opts.find((o) =>
      o.effects?.some((e) => e.type === 'setEnding' && e.id === 'stay')
    );
    expect(goodOne).toBeTruthy();
    const cond = goodOne!.condition!;
    const full = ctx({
      items: ['duty_sheet', 'roll_book'],
      flags: ['suspicious'],
      stats: {}
    });
    expect(evaluateCondition(cond, full)).toBe(true);
  });
});

describe('effects', () => {
  it('addItem and addStat', () => {
    const result = applyEffects(
      [
        { type: 'addItem', id: 'x' },
        { type: 'addStat', key: 'insight', value: 1 }
      ],
      ctx()
    );
    expect(result.items).toContain('x');
    expect(result.stats.insight).toBe(1);
  });

  it('setEnding', () => {
    const result = applyEffects([{ type: 'setEnding', id: 'escape' }], ctx());
    expect(result.endingId).toBe('escape');
  });
});
