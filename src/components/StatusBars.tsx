import React from 'react';
import { motion } from 'motion/react';
import { Status } from '../types';

interface Props {
  status: Status;
}

const ProgressBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="mb-2">
    <div className="flex justify-between text-[10px] uppercase font-bold mb-1 opacity-70">
      <span>{label}</span>
      <span>{value}/100</span>
    </div>
    <div className="h-1.5 w-full bg-black/20 rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        className={`h-full ${color}`}
      />
    </div>
  </div>
);

export const StatusBars: React.FC<Props> = ({ status }) => {
  return (
    <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 shadow-xl">
      <ProgressBar label="Tension" value={status.tension} color="bg-orange-500" />
      <ProgressBar label="Calmness" value={status.calmness} color="bg-blue-400" />
      <ProgressBar label="Stress" value={status.stress} color="bg-purple-500" />
      <ProgressBar label="Streaming Urge" value={status.streamingUrge} color="bg-red-500" />
    </div>
  );
};
