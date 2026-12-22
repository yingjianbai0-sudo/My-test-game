import { useGameStore } from '../game/store';
import { content } from '../game/content';

export default function Inventory() {
  const inventoryOpen = useGameStore((s) => s.inventoryOpen);
  const closeInventory = useGameStore((s) => s.closeInventory);
  const items = useGameStore((s) => s.items);

  if (!inventoryOpen) return null;

  const itemList = content.items.filter((i) => items.includes(i.id));

  return (
    <div className="inventory-overlay" onClick={closeInventory}>
      <div className="inventory-panel" onClick={(e) => e.stopPropagation()}>
        <div className="inventory-header">
          <span>线索与物品</span>
          <button className="inventory-close" onClick={closeInventory}>
            ×
          </button>
        </div>
        <div className="inventory-list">
          {itemList.length === 0 && (
            <div className="inventory-empty">还没有发现任何线索。</div>
          )}
          {itemList.map((item) => (
            <div key={item.id} className="inventory-item">
              <div className="inventory-item-name">{item.name}</div>
              <div className="inventory-item-desc">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
