import { useGameStore } from '../game/store';
import Hotspot from './Hotspot';
import type { Scene } from '../game/types';

interface Props {
  scene: Scene;
}

export default function SceneView({ scene }: Props) {
  const startDialogue = useGameStore((s) => s.startDialogue);
  const markHotspot = useGameStore((s) => s.markHotspot);
  const visited = useGameStore((s) => s.visitedHotspots);
  const currentDialogue = useGameStore((s) => s.currentDialogue);
  const endingId = useGameStore((s) => s.endingId);

  const hidden = !!currentDialogue || !!endingId;

  return (
    <div className="scene-view">
      <div
        className="scene-bg"
        style={{
          backgroundImage: `url(${scene.background})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      {!hidden &&
        scene.hotspots.map((h) => (
          <Hotspot
            key={h.id}
            hotspot={h}
            visited={visited.includes(h.id)}
            onTrigger={() => {
              markHotspot(h.id);
              startDialogue(h.dialogueId);
            }}
          />
        ))}
    </div>
  );
}
