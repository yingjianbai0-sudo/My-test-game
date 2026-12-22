import { useGameStore } from '../game/store';

export default function HUD() {
  const stats = useGameStore((s) => s.stats);
  const items = useGameStore((s) => s.items);
  const openInventory = useGameStore((s) => s.openInventory);
  const currentDialogue = useGameStore((s) => s.currentDialogue);

  if (currentDialogue) return null;

  const insight = stats['insight'] ?? 0;

  return (
    <div className="hud">
      <div className="hud-stats">
        <span className="hud-stat">洞察 {insight}</span>
      </div>
      <button className="hud-btn" onClick={openInventory}>
        线索 ({items.length})
      </button>
    </div>
  );
}
