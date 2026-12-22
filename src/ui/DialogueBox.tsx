import { useGameStore } from '../game/store';
import { content } from '../game/content';

export default function DialogueBox() {
  const currentDialogue = useGameStore((s) => s.currentDialogue);
  const visibleOptions = useGameStore((s) => s.visibleOptions);
  const selectOption = useGameStore((s) => s.selectOption);

  if (!currentDialogue) return null;

  const dialogue = content.dialogues[currentDialogue.id];
  const node = dialogue?.nodes[currentDialogue.nodeId];
  if (!node) return null;

  const options = visibleOptions();

  return (
    <div className="dialogue-overlay">
      <div className="dialogue-box">
        <div className="dialogue-speaker">{node.speaker}</div>
        <div className="dialogue-text">{node.text}</div>
        <div className="dialogue-options">
          {options.map(({ option, index }) => (
            <button
              key={index}
              className="dialogue-option"
              onClick={() => selectOption(index)}
            >
              {option.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
