
import React from 'react';

interface StatsProps {
  moves: number;
  time: number;
}

const Stats: React.FC<StatsProps> = ({ moves, time }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex gap-4 mb-8">
      <div className="glass px-6 py-3 rounded-2xl flex flex-col items-center min-w-[100px]">
        <span className="text-xs uppercase tracking-widest text-indigo-300/70 font-bold mb-1">Time</span>
        <span className="text-2xl font-mono text-white tracking-tighter">{formatTime(time)}</span>
      </div>
      <div className="glass px-6 py-3 rounded-2xl flex flex-col items-center min-w-[100px]">
        <span className="text-xs uppercase tracking-widest text-indigo-300/70 font-bold mb-1">Moves</span>
        <span className="text-2xl font-mono text-white tracking-tighter">{moves}</span>
      </div>
    </div>
  );
};

export default Stats;
