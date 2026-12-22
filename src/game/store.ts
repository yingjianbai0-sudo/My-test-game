import { create } from 'zustand';
import type { GameState, DialogueNode, DialogueOption } from './types';
import { content } from './content';
import { evaluateCondition, type ConditionContext } from './conditions';
import { applyEffects, type EffectContext } from './effects';
import { createInitialState, saveState, loadState } from './save';

interface UIState {
  inventoryOpen: boolean;
}

interface StoreActions {
  startNewGame: () => void;
  loadGame: () => boolean;
  startDialogue: (dialogueId: string) => void;
  selectOption: (optionIndex: number) => void;
  closeDialogue: () => void;
  openInventory: () => void;
  closeInventory: () => void;
  markHotspot: (hotspotId: string) => void;
  currentDialogueNode: () => DialogueNode | null;
  visibleOptions: () => { option: DialogueOption; index: number }[];
  context: () => ConditionContext;
}

export type GameStore = GameState & UIState & StoreActions;

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialState(),
  inventoryOpen: false,

  startNewGame: () => {
    const fresh = createInitialState();
    set({ ...fresh, inventoryOpen: false });
  },

  loadGame: () => {
    const loaded = loadState();
    if (loaded) {
      set({ ...loaded, inventoryOpen: false });
      return true;
    }
    return false;
  },

  startDialogue: (dialogueId) => {
    const dialogue = content.dialogues[dialogueId];
    if (!dialogue) return;
    set({ currentDialogue: { id: dialogueId, nodeId: dialogue.start } });
  },

  selectOption: (optionIndex) => {
    const state = get();
    const cur = state.currentDialogue;
    if (!cur) return;
    const dialogue = content.dialogues[cur.id];
    const node = dialogue?.nodes[cur.nodeId];
    if (!node) return;
    const option = node.options[optionIndex];
    if (!option) return;

    const ctx: EffectContext = {
      items: state.items,
      flags: state.flags,
      stats: state.stats,
      endingId: state.endingId
    };
    const after = applyEffects(option.effects, ctx);

    if (after.endingId) {
      set({
        items: after.items,
        flags: after.flags,
        stats: after.stats,
        endingId: after.endingId,
        currentDialogue: null
      });
      return;
    }

    if (option.next === null) {
      set({
        items: after.items,
        flags: after.flags,
        stats: after.stats,
        currentDialogue: null
      });
      return;
    }

    set({
      items: after.items,
      flags: after.flags,
      stats: after.stats,
      currentDialogue: { id: cur.id, nodeId: option.next }
    });
  },

  closeDialogue: () => set({ currentDialogue: null }),
  openInventory: () => set({ inventoryOpen: true }),
  closeInventory: () => set({ inventoryOpen: false }),

  markHotspot: (hotspotId) => {
    const state = get();
    if (!state.visitedHotspots.includes(hotspotId)) {
      set({ visitedHotspots: [...state.visitedHotspots, hotspotId] });
    }
  },

  currentDialogueNode: () => {
    const state = get();
    const cur = state.currentDialogue;
    if (!cur) return null;
    return content.dialogues[cur.id]?.nodes[cur.nodeId] ?? null;
  },

  visibleOptions: () => {
    const state = get();
    const node = state.currentDialogueNode();
    if (!node) return [];
    const ctx = state.context();
    return node.options
      .map((option, index) => ({ option, index }))
      .filter(({ option }) => evaluateCondition(option.condition, ctx));
  },

  context: () => {
    const state = get();
    return {
      items: state.items,
      flags: state.flags,
      stats: state.stats
    };
  }
}));

function snapshot(s: GameStore): GameState {
  return {
    sceneId: s.sceneId,
    items: s.items,
    flags: s.flags,
    stats: s.stats,
    endingId: s.endingId,
    currentDialogue: s.currentDialogue,
    visitedHotspots: s.visitedHotspots,
    saveVersion: s.saveVersion
  };
}

useGameStore.subscribe((state, prev) => {
  if (
    state.items !== prev.items ||
    state.flags !== prev.flags ||
    state.stats !== prev.stats ||
    state.endingId !== prev.endingId ||
    state.currentDialogue !== prev.currentDialogue ||
    state.visitedHotspots !== prev.visitedHotspots ||
    state.sceneId !== prev.sceneId
  ) {
    saveState(snapshot(state));
  }
});
