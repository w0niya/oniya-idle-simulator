import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scene, Choice } from '../types';

interface Props {
  scene: Scene;
  onChoiceSelect: (choice: Choice) => void;
  isLoading: boolean;
}

export const GameScreen: React.FC<Props> = ({ scene, onChoiceSelect, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [scene]);

  const getGlowColor = (hint?: string) => {
    if (!hint) return 'from-orange-900/20 via-transparent to-blue-900/20';
    if (hint.includes('dark') || hint.includes('melancholy')) return 'from-blue-900/40 via-transparent to-zinc-900/40';
    if (hint.includes('chaos') || hint.includes('panic')) return 'from-red-900/40 via-transparent to-orange-900/40';
    if (hint.includes('happy') || hint.includes('success')) return 'from-yellow-600/20 via-transparent to-green-600/20';
    if (hint.includes('stream')) return 'from-purple-900/30 via-transparent to-blue-600/20';
    return 'from-orange-900/20 via-transparent to-blue-900/20';
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden rounded-2xl border-2 border-white/10 bg-[#050505] shadow-2xl">
      {/* Visual background area (Simulated) */}
      <motion.div 
        animate={{ background: `radial-gradient(circle at 50% 50%, transparent, rgba(0,0,0,0.8))` }}
        className="absolute inset-0 z-0 pointer-events-none" 
      />
      <AnimatePresence>
        <motion.div
          key={scene.visualHint}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          className={`absolute inset-0 z-0 mix-blend-screen pointer-events-none bg-gradient-to-t ${getGlowColor(scene.visualHint)}`}
        />
      </AnimatePresence>
      
      {/* Content Area */}
      <div className="relative z-10 flex-1 flex flex-col p-6 min-h-0">
        
        {/* Description & Log */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto mb-6 pr-2 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.description}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-gray-400 font-sans italic text-sm mb-4 leading-relaxed tracking-wide"
            >
              {scene.description}
            </motion.div>
          </AnimatePresence>

          {/* Dialogue Box */}
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.oniyaDialogue}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-zinc-900/80 border-l-4 border-orange-500 p-4 rounded-r-lg mb-8"
            >
              <div className="text-orange-500 text-xs font-bold uppercase mb-1 tracking-tighter">Oniya</div>
              <div className="text-white text-lg font-medium leading-normal font-sans">
                「{scene.oniyaDialogue}」
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Choices Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {scene.choices.map((choice, idx) => (
            <motion.button
              key={`${choice.text}-${idx}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.02, backgroundColor: 'rgba(249, 115, 22, 0.2)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => !isLoading && onChoiceSelect(choice)}
              disabled={isLoading}
              className="p-4 bg-zinc-800/50 border border-white/10 rounded-xl text-left text-white/90 hover:text-white transition-all group relative overflow-hidden"
            >
              <div className="absolute left-0 top-0 w-1 h-full bg-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="text-xs text-orange-500/60 mr-2 font-mono">0{idx + 1}</span>
              <span className="font-sans text-sm font-medium">{choice.text}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mb-4"
            />
            <div className="text-orange-500 font-mono text-sm uppercase tracking-widest animate-pulse">
              Generating Chaos...
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
