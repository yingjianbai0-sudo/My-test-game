import scenes from '../../content/scenes.json';
import dialogues from '../../content/dialogues.json';
import items from '../../content/items.json';
import type { Content } from './types';

export const content: Content = {
  scenes: scenes.scenes as Content['scenes'],
  dialogues: dialogues.dialogues as Content['dialogues'],
  items: items.items as Content['items']
};
