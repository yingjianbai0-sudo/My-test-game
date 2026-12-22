export interface Item {
  id: string;
  name: string;
  desc: string;
}

export type Condition =
  | { type: 'hasItem'; id: string }
  | { type: 'hasFlag'; key: string }
  | { type: 'statGte'; key: string; value: number }
  | { type: 'allOf'; conditions: Condition[] }
  | { type: 'anyOf'; conditions: Condition[] }
  | { type: 'not'; condition: Condition };

export type Effect =
  | { type: 'addItem'; id: string }
  | { type: 'removeItem'; id: string }
  | { type: 'addStat'; key: string; value: number }
  | { type: 'addFlag'; key: string }
  | { type: 'setEnding'; id: string };

export interface DialogueOption {
  text: string;
  condition?: Condition;
  effects?: Effect[];
  next: string | null;
}

export interface DialogueNode {
  speaker: string;
  text: string;
  options: DialogueOption[];
}

export interface Dialogue {
  start: string;
  nodes: Record<string, DialogueNode>;
}

export interface Hotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  dialogueId: string;
}

export interface Scene {
  id: string;
  name: string;
  background: string;
  hotspots: Hotspot[];
}

export interface Content {
  scenes: Scene[];
  dialogues: Record<string, Dialogue>;
  items: Item[];
}

export interface GameState {
  sceneId: string;
  items: string[];
  flags: string[];
  stats: Record<string, number>;
  endingId: string | null;
  currentDialogue: {
    id: string;
    nodeId: string;
  } | null;
  visitedHotspots: string[];
  saveVersion: number;
}
