import type { Hotspot as HotspotType } from '../game/types';

interface Props {
  hotspot: HotspotType;
  visited: boolean;
  onTrigger: () => void;
}

export default function Hotspot({ hotspot, visited, onTrigger }: Props) {
  return (
    <button
      className={`hotspot ${visited ? 'visited' : ''}`}
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
      onClick={onTrigger}
      aria-label={hotspot.label}
    >
      <span className="hotspot-label">{hotspot.label}</span>
    </button>
  );
}
