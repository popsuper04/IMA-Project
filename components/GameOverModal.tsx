
import React from 'react';

interface GameOverModalProps {
  moves: number;
  time: number;
  onRestart: () => void;
}

const GameOverModal: React.FC<GameOverModalProps> = ({ moves, time, onRestart }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="glass max-w-sm w-full p-8 rounded-3xl border-white/20 text-center shadow-2xl scale-in-95 animate-in">
        <div className="mb-4 text-6xl">🎉</div>
        <h2 className="text-3xl font-bold text-white mb-2">Well Done!</h2>
        <p className="text-indigo-200/70 mb-8">You mastered the glass grid.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white/5 rounded-2xl p-4">
            <div className="text-xs text-indigo-300/50 uppercase tracking-widest font-bold mb-1">Time</div>
            <div className="text-xl text-white font-mono">{formatTime(time)}</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4">
            <div className="text-xs text-indigo-300/50 uppercase tracking-widest font-bold mb-1">Moves</div>
            <div className="text-xl text-white font-mono">{moves}</div>
          </div>
        </div>

        <button 
          onClick={onRestart}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 transition-colors text-white font-bold rounded-2xl shadow-lg shadow-indigo-900/40 active:scale-95 transition-transform"
        >
          Play Again
        </button>
      </div>
    </div>
  );
};

export default GameOverModal;
