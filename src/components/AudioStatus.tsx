import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Music, Volume2, VolumeX, Radio } from 'lucide-react';
import { AudioState } from '../types';

interface Props {
  audio: AudioState;
}

export const AudioStatus: React.FC<Props> = ({ audio }) => {
  return (
    <div className="bg-zinc-900/80 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg mt-4 font-mono text-[11px]">
      <div className="flex items-center gap-2 mb-3 border-b border-white/5 pb-2">
        <Radio size={14} className="text-orange-500 animate-pulse" />
        <span className="uppercase tracking-widest font-black text-white/50">Audio Control AI</span>
        <div className="ml-auto px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20 text-[9px] text-orange-500">
          {audio.isMuted ? 'MUTE_ON' : 'ACTIVE'}
        </div>
      </div>

      <div className="space-y-3">
        {/* BGM Section */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-1.5 text-white/80">
              <Music size={12} />
              <span className="font-bold">【BGM】</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] ${audio.isMuted ? 'bg-zinc-800 text-zinc-500' : 'bg-blue-500/20 text-blue-400'}`}>
                {audio.isMuted ? 'SILENCE' : audio.bgmCategory}
              </span>
            </div>
            <div className="text-white/40">VOL: {audio.isMuted ? 0 : audio.bgmVolume}</div>
          </div>
          <div className="text-white/40 italic pl-5 truncate leading-tight">
            {audio.isMuted ? 'Ambient Silence (Minimal environmental noise)' : audio.bgmDescription}
          </div>
        </div>

        {/* SFX Section */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-1.5 text-white/80">
              <Volume2 size={12} />
              <span className="font-bold">【SFX】</span>
            </div>
            <div className="text-white/40">VOL: {audio.isMuted ? 10 : audio.sfxVolume}</div>
          </div>
          <div className="pl-5 space-y-1">
            <AnimatePresence mode="popLayout">
              {audio.sfxList.length > 0 ? (
                audio.sfxList.map((sfx, i) => (
                  <motion.div
                    key={sfx + i}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-orange-400/80 flex items-center gap-2"
                  >
                    <span className="w-1 h-1 bg-orange-500 rounded-full" />
                    {sfx}
                  </motion.div>
                ))
              ) : (
                <div className="text-white/20 italic">None</div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mute Visualizer */}
        <div className="flex items-center gap-2 pt-2 border-t border-white/5 opacity-50">
          {audio.isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          <div className="flex-1 h-0.5 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              animate={{ 
                width: audio.isMuted ? '0%' : '100%',
                backgroundColor: audio.isMuted ? '#52525b' : '#f97316'
              }}
              className="h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
