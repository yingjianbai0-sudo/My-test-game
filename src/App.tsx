import { useEffect, useState } from 'react';
import { useGameStore } from './game/store';
import { content } from './game/content';
import SceneView from './ui/SceneView';
import DialogueBox from './ui/DialogueBox';
import HUD from './ui/HUD';
import Inventory from './ui/Inventory';
import EndingScreen from './ui/EndingScreen';
import './ui/ui.css';

export default function App() {
  const loadGame = useGameStore((s) => s.loadGame);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const endingId = useGameStore((s) => s.endingId);
  const sceneId = useGameStore((s) => s.sceneId);
  const [ready, setReady] = useState(false);
  const [showStart, setShowStart] = useState(false);

  useEffect(() => {
    const ok = loadGame();
    if (!ok) setShowStart(true);
    setReady(true);
  }, [loadGame]);

  if (!ready) return null;

  if (endingId) {
    return <EndingScreen />;
  }

  if (showStart) {
    return (
      <div className="start-screen">
        <div className="start-title">放学后的值日</div>
        <div className="start-sub">都市怪谈 · 像素剧情冒险</div>
        <button
          className="btn-primary"
          onClick={() => {
            startNewGame();
            setShowStart(false);
          }}
        >
          开始游戏
        </button>
      </div>
    );
  }

  const scene = content.scenes.find((s) => s.id === sceneId) ?? content.scenes[0];

  return (
    <div className="app-root">
      <SceneView scene={scene} />
      <HUD />
      <DialogueBox />
      <Inventory />
    </div>
  );
}
