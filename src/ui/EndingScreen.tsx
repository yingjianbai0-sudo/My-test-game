import { useGameStore } from '../game/store';
import { content } from '../game/content';

function findEndingNode(endingId: string) {
  const targetNodeId = `end_${endingId}`;
  for (const dialogue of Object.values(content.dialogues)) {
    const node = dialogue.nodes[targetNodeId];
    if (node) return node;
  }
  return null;
}

export default function EndingScreen() {
  const endingId = useGameStore((s) => s.endingId);
  const startNewGame = useGameStore((s) => s.startNewGame);

  if (!endingId) return null;

  const node = findEndingNode(endingId);
  const isBad = endingId.startsWith('bad_');

  return (
    <div className={`ending-screen ${isBad ? 'ending-bad' : 'ending-good'}`}>
      <div className="ending-title">{isBad ? '坏结局' : '结局'}</div>
      <div className="ending-text">{node?.text ?? '……'}</div>
      <button className="btn-primary" onClick={() => startNewGame()}>
        重新开始
      </button>
    </div>
  );
}
