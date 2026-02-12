
import React from 'react';
import { CardType } from '../types';

interface CardProps {
  card: CardType;
  index: number;
  onClick: (index: number) => void;
  disabled: boolean;
}

const Card: React.FC<CardProps> = ({ card, index, onClick, disabled }) => {
  const isFlipped = card.isFlipped || card.isMatched;

  return (
    <div 
      className="perspective-1000 aspect-square cursor-pointer"
      onClick={() => !disabled && !isFlipped && onClick(index)}
    >
      <div className={`relative w-full h-full duration-500 preserve-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
        {/* Front Face */}
        <div className="absolute inset-0 w-full h-full backface-hidden glass-card rounded-xl flex items-center justify-center shadow-lg hover:scale-105 transition-transform overflow-hidden">
           <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center relative">
              <div className="absolute inset-0 rounded-full border border-indigo-500/20 animate-pulse"></div>
              <div className="w-2 h-2 rounded-full bg-indigo-500/50"></div>
           </div>
        </div>
        
        {/* Back Face (Image) */}
        <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-slate-900 border border-indigo-400/30 rounded-xl flex items-center justify-center shadow-xl overflow-hidden">
          {card.imageUrl ? (
            <img 
              src={card.imageUrl} 
              alt={card.symbol} 
              className="w-full h-full object-cover brightness-110 contrast-125"
            />
          ) : (
             <span className="text-[10px] font-bold text-white uppercase">{card.symbol}</span>
          )}
          {/* Subtle overlay to enhance glass effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-transparent pointer-events-none"></div>
        </div>
      </div>
    </div>
  );
};

export default Card;
