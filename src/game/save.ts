import type { GameState } from './types';

const STORAGE_KEY = 'after-school-duty-save';
const CURRENT_VERSION = 1;

export interface SavePayload {
  version: number;
  state: GameState;
}

export function createInitialState(): GameState {
  return {
    sceneId: 'classroom',
    items: [],
    flags: [],
    stats: {},
    endingId: null,
    currentDialogue: null,
    visitedHotspots: [],
    saveVersion: CURRENT_VERSION
  };
}

export function saveState(state: GameState): void {
  try {
    const payload: SavePayload = { version: CURRENT_VERSION, state };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn('save failed', e);
  }
}

export function loadState(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavePayload;
    if (parsed.version !== CURRENT_VERSION) {
      return migrate(parsed);
    }
    return parsed.state;
  } catch (e) {
    console.warn('load failed', e);
    return null;
  }
}

function migrate(payload: SavePayload): GameState | null {
  return payload.state;
}

export function clearSave(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('clear failed', e);
  }
}
