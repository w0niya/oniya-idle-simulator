import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Status, Scene, Choice, GameState, AudioState } from './types';
import { generateNextScene, INITIAL_SCENE } from './services/geminiService';
import { StatusBars } from './components/StatusBars';
import { AudioStatus } from './components/AudioStatus';
import { GameScreen } from './components/GameScreen';
import { RefreshCcw, LogOut } from 'lucide-react';

const INITIAL_STATUS: Status = {
  tension: 20,
  calmness: 50,
  stress: 10,
  streamingUrge: 30
};

const INITIAL_AUDIO: AudioState = {
  bgmCategory: 'NORMAL',
  bgmDescription: '静かな部屋の環境音ベース',
  sfxList: [],
  bgmVolume: 70,
  sfxVolume: 80,
  isMuted: false
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>({
    status: INITIAL_STATUS,
    audio: INITIAL_AUDIO,
    history: [],
    currentScene: INITIAL_SCENE,
    isGameOver: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateStatus = useCallback((delta: Partial<Status>) => {
    setGameState(prev => ({
      ...prev,
      status: {
        tension: Math.max(0, Math.min(100, (prev.status.tension + (delta.tension || 0)))),
        calmness: Math.max(0, Math.min(100, (prev.status.calmness + (delta.calmness || 0)))),
        stress: Math.max(0, Math.min(100, (prev.status.stress + (delta.stress || 0)))),
        streamingUrge: Math.max(0, Math.min(100, (prev.status.streamingUrge + (delta.streamingUrge || 0)))),
      }
    }));
  }, []);

  const handleAction = async (action: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const nextScene = await generateNextScene(gameState.status, action);
      
      setGameState(prev => ({
        ...prev,
        currentScene: nextScene,
        history: [...prev.history, { scene: prev.currentScene!, selectedChoice: action }],
        isGameOver: !!nextScene.isEnding,
        endingTitle: nextScene.endingTitle,
        audio: {
          ...prev.audio,
          ...(nextScene.audio || {}),
          isMuted: nextScene.audio?.isMuted ?? prev.audio.isMuted
        }
      }));

      if (nextScene.statusDelta) {
        updateStatus(nextScene.statusDelta);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期せぬエラーだ。おにや、逃亡か？');
    } finally {
      setIsLoading(false);
    }
  };

  const restartGame = () => {
    setGameState({
      status: INITIAL_STATUS,
      audio: INITIAL_AUDIO,
      history: [],
      currentScene: INITIAL_SCENE,
      isGameOver: false
    });
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col font-sans p-4 sm:p-6 lg:p-8">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(249,115,22,0.05),transparent_70%)]" />
        <div className="absolute top-0 left-0 w-full h-full opacity-30 mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      </div>

      <main className="max-w-4xl mx-auto w-full flex-1 flex flex-col z-10">
        {/* Header */}
        <header className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tighter text-white">
              おにやの暇つぶし<span className="text-orange-500">シミュレーター</span>
            </h1>
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">
              Life Simulator Engine v1.0.4 // ONIYA_MODE: ACTIVE
            </p>
          </div>
          <button 
            onClick={restartGame}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors group"
            title="リセット"
          >
            <RefreshCcw size={20} className="text-white/60 group-hover:text-orange-500 transition-colors" />
          </button>
        </header>

        {/* Content Layout */}
        <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
          {/* Left: Status and Controls */}
          <aside className="w-full lg:w-72 flex flex-col gap-4">
            <StatusBars status={gameState.status} />
            <AudioStatus audio={gameState.audio} />
            
            <div className="hidden lg:block bg-zinc-900/50 p-4 rounded-xl border border-white/5">
              <h3 className="text-[10px] font-bold text-white/40 uppercase mb-3 flex items-center gap-2">
                <LogOut size={12} /> Recent History
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {gameState.history.slice(-5).reverse().map((h, i) => (
                  <div key={i} className="text-[11px] text-white/60 border-l border-white/10 pl-3">
                    <div className="text-white/30 text-[9px] mb-0.5">{h.selectedChoice}</div>
                    <div className="truncate italic">"{h.scene.oniyaDialogue.slice(0, 30)}..."</div>
                  </div>
                ))}
                {gameState.history.length === 0 && (
                  <div className="text-[11px] text-white/30 italic">No history yet...</div>
                )}
              </div>
            </div>

            <div className="bg-orange-500/10 p-4 rounded-xl border border-orange-500/20 text-[11px] leading-relaxed text-orange-200/70">
              <strong className="text-orange-500 block mb-1 underline">HINT:</strong>
              単語入力を使うと、おにやの「現実」が予測不可能な形に変貌するぞ。詰んだらカオスに頼れ。
            </div>
          </aside>

          {/* Right: Game Display */}
          <section className="flex-1 flex flex-col min-h-[400px]">
            <AnimatePresence mode="wait">
              {gameState.isGameOver ? (
                <motion.div
                  key="gameover"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="flex-1 bg-zinc-900 border-2 border-orange-500 flex flex-col items-center justify-center p-8 rounded-2xl text-center"
                >
                  <h2 className="text-xs font-mono text-orange-500 mb-2 uppercase tracking-[0.3em]">Ending Reached</h2>
                  <h1 className="text-4xl font-black text-white mb-6 uppercase tracking-tight">
                    {gameState.endingTitle || '崩壊した世界'}
                  </h1>
                  <p className="text-gray-400 mb-8 max-w-md">
                    {gameState.currentScene?.description}
                  </p>
                  <button
                    onClick={restartGame}
                    className="px-8 py-3 bg-white text-black font-bold rounded-full hover:bg-orange-500 hover:text-white transition-all transform hover:scale-105"
                  >
                    もう一度暇を潰す
                  </button>
                </motion.div>
              ) : (
                <GameScreen
                  key="gamescreen"
                  scene={gameState.currentScene!}
                  onChoiceSelect={(c) => handleAction(c.text)}
                  isLoading={isLoading}
                />
              )}
            </AnimatePresence>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-xs text-center font-mono"
              >
                ERROR: {error}
              </motion.div>
            )}
          </section>
        </div>
      </main>

      <footer className="mt-8 text-center text-[10px] text-white/20 font-mono">
        © 2026 ONIYA KILLING TIME SIMULATOR // POWERED BY GEMINI-AI-CORE
      </footer>
    </div>
  );
}
