
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CardType, GameState } from './types';
import Card from './components/Card';
import Stats from './components/Stats';
import GameOverModal from './components/GameOverModal';

const INSTRUMENTS = [
  'Sitar', 
  'Tabla', 
  'Veena', 
  'Bansuri', 
  'Sarangi', 
  'Sarod', 
  'Mridangam', 
  'Shehnai'
];

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    cards: [],
    moves: 0,
    time: 0,
    isGameOver: false,
    flippedIndices: [],
    isGenerating: true,
    generationProgress: 0,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const imageCache = useRef<Record<string, string>>({});

  const generateInstrumentImages = async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const newCache: Record<string, string> = {};
    
    setGameState(prev => ({ ...prev, isGenerating: true, generationProgress: 0 }));

    for (let i = 0; i < INSTRUMENTS.length; i++) {
      const instrument = INSTRUMENTS[i];
      
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [{
              text: `A high-quality 3D minimalist holographic icon of a ${instrument} (Indian classical instrument), vibrant golden glowing lines on a deep dark indigo glass background, centered, professional studio lighting, 4k, square aspect ratio.`
            }]
          },
          config: {
            imageConfig: { aspectRatio: "1:1" }
          }
        });

        const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (part?.inlineData) {
          newCache[instrument] = `data:image/png;base64,${part.inlineData.data}`;
        }
      } catch (error) {
        console.error(`Failed to generate image for ${instrument}`, error);
      }
      
      setGameState(prev => ({ 
        ...prev, 
        generationProgress: Math.round(((i + 1) / INSTRUMENTS.length) * 100) 
      }));
    }

    imageCache.current = newCache;
    return newCache;
  };

  const initGame = useCallback(async (regenerateImages = false) => {
    let images = imageCache.current;
    
    if (regenerateImages || Object.keys(images).length === 0) {
      images = await generateInstrumentImages();
    }

    const deck = [...INSTRUMENTS, ...INSTRUMENTS]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({
        id: index,
        symbol,
        imageUrl: images[symbol],
        isFlipped: false,
        isMatched: false,
      }));

    setGameState(prev => ({
      ...prev,
      cards: deck,
      moves: 0,
      time: 0,
      isGameOver: false,
      flippedIndices: [],
      isGenerating: false,
    }));
    setIsProcessing(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    let interval: number | undefined;
    if (!gameState.isGameOver && !gameState.isGenerating && gameState.cards.length > 0) {
      interval = window.setInterval(() => {
        setGameState(prev => ({ ...prev, time: prev.time + 1 }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState.isGameOver, gameState.isGenerating, gameState.cards.length]);

  const handleCardClick = (index: number) => {
    if (isProcessing || gameState.isGenerating) return;

    const { cards, flippedIndices } = gameState;
    const newCards = [...cards];
    newCards[index].isFlipped = true;

    const newFlippedIndices = [...flippedIndices, index];

    if (newFlippedIndices.length === 2) {
      setIsProcessing(true);
      const [first, second] = newFlippedIndices;

      if (newCards[first].symbol === newCards[second].symbol) {
        newCards[first].isMatched = true;
        newCards[second].isMatched = true;
        const allMatched = newCards.every(c => c.isMatched);
        
        setGameState(prev => ({
          ...prev,
          cards: newCards,
          moves: prev.moves + 1,
          flippedIndices: [],
          isGameOver: allMatched
        }));
        setIsProcessing(false);
      } else {
        setGameState(prev => ({
          ...prev,
          cards: newCards,
          moves: prev.moves + 1,
          flippedIndices: newFlippedIndices
        }));

        setTimeout(() => {
          newCards[first].isFlipped = false;
          newCards[second].isFlipped = false;
          setGameState(prev => ({
            ...prev,
            cards: newCards,
            flippedIndices: []
          }));
          setIsProcessing(false);
        }, 800);
      }
    } else {
      setGameState(prev => ({
        ...prev,
        cards: newCards,
        flippedIndices: newFlippedIndices
      }));
    }
  };

  if (gameState.isGenerating) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-900/20 blur-[120px] rounded-full"></div>
        
        <div className="glass p-10 rounded-[2.5rem] flex flex-col items-center max-w-sm w-full relative z-10 border-white/10">
          <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
          <h2 className="text-2xl font-bold text-white mb-2">Tuning Instruments</h2>
          <p className="text-indigo-300/60 text-center text-sm mb-6 uppercase tracking-widest font-bold">
            Generating Musical Assets...
          </p>
          
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
             <div 
               className="h-full bg-indigo-500 transition-all duration-500 ease-out" 
               style={{ width: `${gameState.generationProgress}%` }}
             ></div>
          </div>
          <span className="text-white/40 text-xs mt-3 font-mono">{gameState.generationProgress}%</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-slate-950 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-900/20 blur-[120px] rounded-full"></div>

      <div className="relative z-10 text-center mb-8">
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
          GL<span className="text-indigo-500">A</span>SS MEMORY
        </h1>
        <p className="text-indigo-300/50 text-xs tracking-[0.2em] uppercase font-bold">Classical Instrument Edition</p>
      </div>

      <Stats moves={gameState.moves} time={gameState.time} />

      <div className="grid grid-cols-4 gap-3 sm:gap-4 w-full max-w-md relative z-10">
        {gameState.cards.map((card, index) => (
          <Card 
            key={card.id} 
            card={card} 
            index={index} 
            onClick={handleCardClick}
            disabled={isProcessing}
          />
        ))}
      </div>

      <div className="mt-12 relative z-10">
        <button 
          onClick={() => initGame(false)}
          className="text-indigo-300/50 hover:text-white transition-colors flex items-center gap-2 group"
        >
          <svg className="w-4 h-4 group-hover:rotate-180 duration-500 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="text-xs uppercase tracking-widest font-bold">New Layout</span>
        </button>
      </div>

      {gameState.isGameOver && (
        <GameOverModal 
          moves={gameState.moves} 
          time={gameState.time} 
          onRestart={() => initGame(false)} 
        />
      )}
    </div>
  );
};

export default App;
